package handlers

import (
	"net/http"

	"github.com/gin-gonic/gin"
	"github.com/seatsync/seatsync/internal/models"
	"github.com/seatsync/seatsync/internal/services"
)

type ShowtimeHandler struct {
	Service *services.ShowtimeService
}

func NewShowtimeHandler(s *services.ShowtimeService) *ShowtimeHandler {
	return &ShowtimeHandler{Service: s}
}

// GET /api/movies/:id/showtimes
func (h *ShowtimeHandler) GetByMovieID(c *gin.Context) {
	movieID := c.Param("id")
	dateFilter := c.Query("date")

	showtimes, err := h.Service.GetByMovieID(movieID, dateFilter)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"showtimes": showtimes})
}

// POST /api/movies/:id/showtimes (admin)
func (h *ShowtimeHandler) Create(c *gin.Context) {
	movieID := c.Param("id")

	var req models.CreateShowtimeRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	showtime, err := h.Service.Create(movieID, req)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, gin.H{"showtime": showtime})
}

// PUT /api/showtimes/:id (admin)
func (h *ShowtimeHandler) Update(c *gin.Context) {
	var req models.UpdateShowtimeRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	showtime, err := h.Service.Update(c.Param("id"), req)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"showtime": showtime})
}

// DELETE /api/showtimes/:id (admin)
func (h *ShowtimeHandler) Delete(c *gin.Context) {
	if err := h.Service.Delete(c.Param("id")); err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Showtime deleted successfully"})
}
