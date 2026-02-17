package services

import (
	"errors"

	"github.com/seatsync/seatsync/internal/models"
	"gorm.io/gorm"
)

type MovieService struct {
	DB *gorm.DB
}

func NewMovieService(db *gorm.DB) *MovieService {
	return &MovieService{DB: db}
}

func (s *MovieService) Create(req models.CreateMovieRequest) (*models.Movie, error) {
	movie := models.Movie{
		Title:       req.Title,
		Description: req.Description,
		PosterURL:   req.PosterURL,
		Genre:       req.Genre,
	}

	if err := s.DB.Create(&movie).Error; err != nil {
		return nil, err
	}
	return &movie, nil
}

func (s *MovieService) GetAll(genre string) ([]models.Movie, error) {
	var movies []models.Movie
	query := s.DB.Order("created_at DESC")
	if genre != "" {
		query = query.Where("genre = ?", genre)
	}
	if err := query.Find(&movies).Error; err != nil {
		return nil, err
	}
	return movies, nil
}

func (s *MovieService) GetByID(id string) (*models.Movie, error) {
	var movie models.Movie
	if err := s.DB.Preload("Showtimes").First(&movie, "id = ?", id).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, errors.New("movie not found")
		}
		return nil, err
	}
	return &movie, nil
}

func (s *MovieService) Update(id string, req models.UpdateMovieRequest) (*models.Movie, error) {
	var movie models.Movie
	if err := s.DB.First(&movie, "id = ?", id).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, errors.New("movie not found")
		}
		return nil, err
	}

	if req.Title != nil {
		movie.Title = *req.Title
	}
	if req.Description != nil {
		movie.Description = *req.Description
	}
	if req.PosterURL != nil {
		movie.PosterURL = *req.PosterURL
	}
	if req.Genre != nil {
		movie.Genre = *req.Genre
	}

	if err := s.DB.Save(&movie).Error; err != nil {
		return nil, err
	}
	return &movie, nil
}

func (s *MovieService) Delete(id string) error {
	result := s.DB.Delete(&models.Movie{}, "id = ?", id)
	if result.RowsAffected == 0 {
		return errors.New("movie not found")
	}
	return result.Error
}
