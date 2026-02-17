package models

import (
	"time"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

type Movie struct {
	ID          string     `json:"id" gorm:"type:char(36);primaryKey"`
	Title       string     `json:"title" gorm:"type:varchar(255);not null"`
	Description string     `json:"description" gorm:"type:text"`
	PosterURL   string     `json:"poster_url" gorm:"type:varchar(500)"`
	Genre       string     `json:"genre" gorm:"type:varchar(100);index;not null"`
	Showtimes   []Showtime `json:"showtimes,omitempty" gorm:"foreignKey:MovieID;constraint:OnDelete:CASCADE"`
	CreatedAt   time.Time  `json:"created_at"`
	UpdatedAt   time.Time  `json:"updated_at"`
}

func (m *Movie) BeforeCreate(tx *gorm.DB) error {
	if m.ID == "" {
		m.ID = uuid.New().String()
	}
	return nil
}

// DTOs

type CreateMovieRequest struct {
	Title       string `json:"title" binding:"required"`
	Description string `json:"description"`
	PosterURL   string `json:"poster_url"`
	Genre       string `json:"genre" binding:"required"`
}

type UpdateMovieRequest struct {
	Title       *string `json:"title"`
	Description *string `json:"description"`
	PosterURL   *string `json:"poster_url"`
	Genre       *string `json:"genre"`
}
