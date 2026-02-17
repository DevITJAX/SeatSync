package models

import (
	"time"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

type Seat struct {
	ID         string    `json:"id" gorm:"type:char(36);primaryKey"`
	ShowtimeID string    `json:"showtime_id" gorm:"type:char(36);index;not null"`
	SeatRow    string    `json:"seat_row" gorm:"type:char(1);not null"`
	SeatNumber int       `json:"seat_number" gorm:"not null"`
	IsReserved bool      `json:"is_reserved" gorm:"default:false;not null"`
	CreatedAt  time.Time `json:"created_at"`
}

func (s *Seat) BeforeCreate(tx *gorm.DB) error {
	if s.ID == "" {
		s.ID = uuid.New().String()
	}
	return nil
}
