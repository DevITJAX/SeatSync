package services

import (
	"errors"
	"fmt"
	"time"

	"github.com/seatsync/seatsync/internal/models"
	"gorm.io/gorm"
	"gorm.io/gorm/clause"
)

type ReservationService struct {
	DB *gorm.DB
}

func NewReservationService(db *gorm.DB) *ReservationService {
	return &ReservationService{DB: db}
}

// ReserveSeats creates a reservation with seat locking to prevent overbooking.
func (s *ReservationService) ReserveSeats(userID string, req models.CreateReservationRequest) (*models.Reservation, error) {
	// Verify showtime exists
	var showtime models.Showtime
	if err := s.DB.First(&showtime, "id = ?", req.ShowtimeID).Error; err != nil {
		return nil, errors.New("showtime not found")
	}

	// Showtime must be in the future
	if showtime.StartTime.Before(time.Now()) {
		return nil, errors.New("cannot reserve seats for a past showtime")
	}

	var reservation models.Reservation

	// Use a transaction with row-level locking to prevent overbooking
	err := s.DB.Transaction(func(tx *gorm.DB) error {
		// Lock the requested seats using SELECT FOR UPDATE
		var seats []models.Seat
		if err := tx.Clauses(clause.Locking{Strength: "UPDATE"}).
			Where("id IN ? AND showtime_id = ?", req.SeatIDs, req.ShowtimeID).
			Find(&seats).Error; err != nil {
			return fmt.Errorf("failed to lock seats: %w", err)
		}

		// Verify all requested seats were found
		if len(seats) != len(req.SeatIDs) {
			return errors.New("one or more seat IDs are invalid for this showtime")
		}

		// Check none are already reserved
		for _, seat := range seats {
			if seat.IsReserved {
				return fmt.Errorf("seat %s%d is already reserved", seat.SeatRow, seat.SeatNumber)
			}
		}

		// Mark seats as reserved
		if err := tx.Model(&models.Seat{}).
			Where("id IN ?", req.SeatIDs).
			Update("is_reserved", true).Error; err != nil {
			return fmt.Errorf("failed to reserve seats: %w", err)
		}

		// Create reservation
		totalPrice := showtime.Price * float64(len(seats))
		reservation = models.Reservation{
			UserID:     userID,
			ShowtimeID: req.ShowtimeID,
			Status:     models.StatusConfirmed,
			TotalPrice: totalPrice,
		}

		if err := tx.Create(&reservation).Error; err != nil {
			return fmt.Errorf("failed to create reservation: %w", err)
		}

		// Link seats to reservation (many-to-many)
		if err := tx.Model(&reservation).Association("Seats").Append(&seats); err != nil {
			return fmt.Errorf("failed to link seats: %w", err)
		}

		return nil
	})

	if err != nil {
		return nil, err
	}

	// Reload with associations
	s.DB.Preload("Seats").Preload("Showtime").Preload("Showtime.Movie").First(&reservation, "id = ?", reservation.ID)
	return &reservation, nil
}

// GetUserReservations returns all reservations for a user.
func (s *ReservationService) GetUserReservations(userID string) ([]models.Reservation, error) {
	var reservations []models.Reservation
	if err := s.DB.
		Preload("Seats").
		Preload("Showtime").
		Preload("Showtime.Movie").
		Where("user_id = ?", userID).
		Order("created_at DESC").
		Find(&reservations).Error; err != nil {
		return nil, err
	}
	return reservations, nil
}

// CancelReservation cancels an upcoming reservation and frees the seats.
func (s *ReservationService) CancelReservation(userID, reservationID string) error {
	return s.DB.Transaction(func(tx *gorm.DB) error {
		var reservation models.Reservation
		if err := tx.Preload("Seats").Preload("Showtime").
			First(&reservation, "id = ? AND user_id = ?", reservationID, userID).Error; err != nil {
			if errors.Is(err, gorm.ErrRecordNotFound) {
				return errors.New("reservation not found")
			}
			return err
		}

		if reservation.Status == models.StatusCancelled {
			return errors.New("reservation is already cancelled")
		}

		// Only allow cancelling upcoming reservations
		if reservation.Showtime != nil && reservation.Showtime.StartTime.Before(time.Now()) {
			return errors.New("cannot cancel a past reservation")
		}

		// Free the seats
		seatIDs := make([]string, len(reservation.Seats))
		for i, seat := range reservation.Seats {
			seatIDs[i] = seat.ID
		}

		if err := tx.Model(&models.Seat{}).
			Where("id IN ?", seatIDs).
			Update("is_reserved", false).Error; err != nil {
			return fmt.Errorf("failed to free seats: %w", err)
		}

		// Update reservation status
		reservation.Status = models.StatusCancelled
		if err := tx.Save(&reservation).Error; err != nil {
			return err
		}

		return nil
	})
}

// GetAllReservations returns all reservations (admin).
func (s *ReservationService) GetAllReservations() ([]models.Reservation, error) {
	var reservations []models.Reservation
	if err := s.DB.
		Preload("Seats").
		Preload("Showtime").
		Preload("Showtime.Movie").
		Preload("User").
		Order("created_at DESC").
		Find(&reservations).Error; err != nil {
		return nil, err
	}
	return reservations, nil
}

// GetAdminReport generates capacity and revenue reports.
func (s *ReservationService) GetAdminReport() (*models.AdminReportResponse, error) {
	report := &models.AdminReportResponse{}

	// Total confirmed reservations
	s.DB.Model(&models.Reservation{}).Where("status = ?", models.StatusConfirmed).Count(&report.TotalReservations)

	// Total revenue from confirmed reservations
	s.DB.Model(&models.Reservation{}).Where("status = ?", models.StatusConfirmed).
		Select("COALESCE(SUM(total_price), 0)").Scan(&report.TotalRevenue)

	// Total seats across all showtimes
	s.DB.Model(&models.Seat{}).Count(&report.TotalSeats)

	// Reserved seats
	s.DB.Model(&models.Seat{}).Where("is_reserved = ?", true).Count(&report.ReservedSeats)

	if report.TotalSeats > 0 {
		report.CapacityPercentage = float64(report.ReservedSeats) / float64(report.TotalSeats) * 100
	}

	// Revenue by movie
	s.DB.Raw(`
		SELECT m.id as movie_id, m.title as movie_title, 
			   COALESCE(SUM(r.total_price), 0) as revenue,
			   COUNT(r.id) as bookings
		FROM movies m
		LEFT JOIN showtimes s ON s.movie_id = m.id
		LEFT JOIN reservations r ON r.showtime_id = s.id AND r.status = 'confirmed'
		GROUP BY m.id, m.title
		ORDER BY revenue DESC
	`).Scan(&report.RevenueByMovie)

	// Showtime capacities
	s.DB.Raw(`
		SELECT s.id as showtime_id, m.title as movie_title, s.theater_name,
			   s.start_time, s.total_seats,
			   COALESCE(SUM(CASE WHEN se.is_reserved = true THEN 1 ELSE 0 END), 0) as reserved_seats,
			   CASE WHEN s.total_seats > 0 
			        THEN COALESCE(SUM(CASE WHEN se.is_reserved = true THEN 1 ELSE 0 END), 0) * 100.0 / s.total_seats 
			        ELSE 0 END as percentage
		FROM showtimes s
		JOIN movies m ON m.id = s.movie_id
		LEFT JOIN seats se ON se.showtime_id = s.id
		GROUP BY s.id, m.title, s.theater_name, s.start_time, s.total_seats
		ORDER BY s.start_time ASC
	`).Scan(&report.ShowtimeCapacities)

	return report, nil
}

// GetSeatsByShowtime returns all seats for a showtime.
func (s *ReservationService) GetSeatsByShowtime(showtimeID string) ([]models.Seat, error) {
	var seats []models.Seat
	if err := s.DB.Where("showtime_id = ?", showtimeID).
		Order("seat_row ASC, seat_number ASC").
		Find(&seats).Error; err != nil {
		return nil, err
	}
	return seats, nil
}
