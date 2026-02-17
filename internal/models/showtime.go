package models

import (
	"time"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

type Showtime struct {
	ID          string    `json:"id" gorm:"type:char(36);primaryKey"`
	MovieID     string    `json:"movie_id" gorm:"type:char(36);index;not null"`
	Movie       *Movie    `json:"movie,omitempty" gorm:"foreignKey:MovieID"`
	TheaterName string    `json:"theater_name" gorm:"type:varchar(255);not null"`
	StartTime   time.Time `json:"start_time" gorm:"not null;index"`
	EndTime     time.Time `json:"end_time" gorm:"not null"`
	Price       float64   `json:"price" gorm:"type:decimal(10,2);not null"`
	TotalSeats  int       `json:"total_seats" gorm:"not null"`
	Seats       []Seat    `json:"seats,omitempty" gorm:"foreignKey:ShowtimeID;constraint:OnDelete:CASCADE"`
	CreatedAt   time.Time `json:"created_at"`
	UpdatedAt   time.Time `json:"updated_at"`
}

func (s *Showtime) BeforeCreate(tx *gorm.DB) error {
	if s.ID == "" {
		s.ID = uuid.New().String()
	}
	return nil
}

// DTOs

type CreateShowtimeRequest struct {
	TheaterName string  `json:"theater_name" binding:"required"`
	StartTime   string  `json:"start_time" binding:"required"`
	EndTime     string  `json:"end_time" binding:"required"`
	Price       float64 `json:"price" binding:"required,gt=0"`
	Rows        int     `json:"rows" binding:"required,min=1,max=26"`
	SeatsPerRow int     `json:"seats_per_row" binding:"required,min=1,max=50"`
}

type UpdateShowtimeRequest struct {
	TheaterName *string  `json:"theater_name"`
	StartTime   *string  `json:"start_time"`
	EndTime     *string  `json:"end_time"`
	Price       *float64 `json:"price"`
}
