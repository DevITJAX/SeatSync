package handlers

import (
	"net/http"

	"github.com/gin-gonic/gin"
	"github.com/seatsync/seatsync/internal/models"
	"github.com/seatsync/seatsync/internal/services"
)

type MovieHandler struct {
	Service *services.MovieService
}

func NewMovieHandler(s *services.MovieService) *MovieHandler {
	return &MovieHandler{Service: s}
}

// GET /api/movies
func (h *MovieHandler) GetAll(c *gin.Context) {
	genre := c.Query("genre")
	movies, err := h.Service.GetAll(genre)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch movies"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"movies": movies})
}

// GET /api/movies/:id
func (h *MovieHandler) GetByID(c *gin.Context) {
	movie, err := h.Service.GetByID(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"movie": movie})
}

// POST /api/movies (admin)
func (h *MovieHandler) Create(c *gin.Context) {
	var req models.CreateMovieRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	movie, err := h.Service.Create(req)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, gin.H{"movie": movie})
}

// PUT /api/movies/:id (admin)
func (h *MovieHandler) Update(c *gin.Context) {
	var req models.UpdateMovieRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	movie, err := h.Service.Update(c.Param("id"), req)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"movie": movie})
}

// DELETE /api/movies/:id (admin)
func (h *MovieHandler) Delete(c *gin.Context) {
	if err := h.Service.Delete(c.Param("id")); err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Movie deleted successfully"})
}
