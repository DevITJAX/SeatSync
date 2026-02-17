package services

import (
	"errors"
	"fmt"
	"time"

	"github.com/seatsync/seatsync/internal/models"
	"gorm.io/gorm"
)

type ShowtimeService struct {
	DB *gorm.DB
}

func NewShowtimeService(db *gorm.DB) *ShowtimeService {
	return &ShowtimeService{DB: db}
}

func (s *ShowtimeService) Create(movieID string, req models.CreateShowtimeRequest) (*models.Showtime, error) {
	// Verify movie exists
	var movie models.Movie
	if err := s.DB.First(&movie, "id = ?", movieID).Error; err != nil {
		return nil, errors.New("movie not found")
	}

	startTime, err := time.Parse(time.RFC3339, req.StartTime)
	if err != nil {
		return nil, errors.New("invalid start_time format, use RFC3339 (e.g. 2025-01-15T14:00:00Z)")
	}

	endTime, err := time.Parse(time.RFC3339, req.EndTime)
	if err != nil {
		return nil, errors.New("invalid end_time format, use RFC3339 (e.g. 2025-01-15T16:00:00Z)")
	}

	if endTime.Before(startTime) || endTime.Equal(startTime) {
		return nil, errors.New("end_time must be after start_time")
	}

	totalSeats := req.Rows * req.SeatsPerRow

	showtime := models.Showtime{
		MovieID:     movieID,
		TheaterName: req.TheaterName,
		StartTime:   startTime,
		EndTime:     endTime,
		Price:       req.Price,
		TotalSeats:  totalSeats,
	}

	// Use transaction to create showtime and seats together
	err = s.DB.Transaction(func(tx *gorm.DB) error {
		if err := tx.Create(&showtime).Error; err != nil {
			return err
		}

		// Generate seats
		seats := make([]models.Seat, 0, totalSeats)
		for r := 0; r < req.Rows; r++ {
			row := string(rune('A' + r))
			for seat := 1; seat <= req.SeatsPerRow; seat++ {
				seats = append(seats, models.Seat{
					ShowtimeID: showtime.ID,
					SeatRow:    row,
					SeatNumber: seat,
					IsReserved: false,
				})
			}
		}

		// Batch insert seats
		if err := tx.CreateInBatches(seats, 100).Error; err != nil {
			return err
		}

		return nil
	})

	if err != nil {
		return nil, fmt.Errorf("failed to create showtime: %w", err)
	}

	// Reload with seats
	s.DB.Preload("Seats").First(&showtime, "id = ?", showtime.ID)
	return &showtime, nil
}

func (s *ShowtimeService) GetByMovieID(movieID string, dateFilter string) ([]models.Showtime, error) {
	query := s.DB.Where("movie_id = ?", movieID)

	if dateFilter != "" {
		date, err := time.Parse("2006-01-02", dateFilter)
		if err != nil {
			return nil, errors.New("invalid date format, use YYYY-MM-DD")
		}
		nextDay := date.AddDate(0, 0, 1)
		query = query.Where("start_time >= ? AND start_time < ?", date, nextDay)
	}

	var showtimes []models.Showtime
	if err := query.Order("start_time ASC").Find(&showtimes).Error; err != nil {
		return nil, err
	}
	return showtimes, nil
}

func (s *ShowtimeService) Update(id string, req models.UpdateShowtimeRequest) (*models.Showtime, error) {
	var showtime models.Showtime
	if err := s.DB.First(&showtime, "id = ?", id).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, errors.New("showtime not found")
		}
		return nil, err
	}

	if req.TheaterName != nil {
		showtime.TheaterName = *req.TheaterName
	}
	if req.StartTime != nil {
		t, err := time.Parse(time.RFC3339, *req.StartTime)
		if err != nil {
			return nil, errors.New("invalid start_time format")
		}
		showtime.StartTime = t
	}
	if req.EndTime != nil {
		t, err := time.Parse(time.RFC3339, *req.EndTime)
		if err != nil {
			return nil, errors.New("invalid end_time format")
		}
		showtime.EndTime = t
	}
	if req.Price != nil {
		showtime.Price = *req.Price
	}

	if err := s.DB.Save(&showtime).Error; err != nil {
		return nil, err
	}
	return &showtime, nil
}

func (s *ShowtimeService) Delete(id string) error {
	result := s.DB.Delete(&models.Showtime{}, "id = ?", id)
	if result.RowsAffected == 0 {
		return errors.New("showtime not found")
	}
	return result.Error
}
