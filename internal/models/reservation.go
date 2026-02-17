package models

import (
	"time"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

type ReservationStatus string

const (
	StatusConfirmed ReservationStatus = "confirmed"
	StatusCancelled ReservationStatus = "cancelled"
)

type Reservation struct {
	ID         string            `json:"id" gorm:"type:char(36);primaryKey"`
	UserID     string            `json:"user_id" gorm:"type:char(36);index;not null"`
	User       *User             `json:"user,omitempty" gorm:"foreignKey:UserID"`
	ShowtimeID string            `json:"showtime_id" gorm:"type:char(36);index;not null"`
	Showtime   *Showtime         `json:"showtime,omitempty" gorm:"foreignKey:ShowtimeID"`
	Status     ReservationStatus `json:"status" gorm:"type:varchar(20);default:'confirmed';not null"`
	TotalPrice float64           `json:"total_price" gorm:"type:decimal(10,2);not null"`
	Seats      []Seat            `json:"seats,omitempty" gorm:"many2many:reservation_seats"`
	CreatedAt  time.Time         `json:"created_at"`
	UpdatedAt  time.Time         `json:"updated_at"`
}

func (r *Reservation) BeforeCreate(tx *gorm.DB) error {
	if r.ID == "" {
		r.ID = uuid.New().String()
	}
	if r.Status == "" {
		r.Status = StatusConfirmed
	}
	return nil
}

// DTOs

type CreateReservationRequest struct {
	ShowtimeID string   `json:"showtime_id" binding:"required"`
	SeatIDs    []string `json:"seat_ids" binding:"required,min=1"`
}

type ReservationResponse struct {
	ID         string            `json:"id"`
	UserID     string            `json:"user_id"`
	ShowtimeID string            `json:"showtime_id"`
	Showtime   *Showtime         `json:"showtime,omitempty"`
	Status     ReservationStatus `json:"status"`
	TotalPrice float64           `json:"total_price"`
	Seats      []Seat            `json:"seats"`
	CreatedAt  time.Time         `json:"created_at"`
}

type AdminReportResponse struct {
	TotalReservations  int64              `json:"total_reservations"`
	TotalRevenue       float64            `json:"total_revenue"`
	TotalSeats         int64              `json:"total_seats"`
	ReservedSeats      int64              `json:"reserved_seats"`
	CapacityPercentage float64            `json:"capacity_percentage"`
	RevenueByMovie     []MovieRevenue     `json:"revenue_by_movie"`
	ShowtimeCapacities []ShowtimeCapacity `json:"showtime_capacities"`
}

type MovieRevenue struct {
	MovieID    string  `json:"movie_id"`
	MovieTitle string  `json:"movie_title"`
	Revenue    float64 `json:"revenue"`
	Bookings   int64   `json:"bookings"`
}

type ShowtimeCapacity struct {
	ShowtimeID    string  `json:"showtime_id"`
	MovieTitle    string  `json:"movie_title"`
	TheaterName   string  `json:"theater_name"`
	StartTime     string  `json:"start_time"`
	TotalSeats    int     `json:"total_seats"`
	ReservedSeats int64   `json:"reserved_seats"`
	Percentage    float64 `json:"percentage"`
}
