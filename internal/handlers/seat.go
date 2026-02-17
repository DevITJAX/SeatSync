package handlers

import (
	"net/http"

	"github.com/gin-gonic/gin"
	"github.com/seatsync/seatsync/internal/services"
)

type SeatHandler struct {
	Service *services.ReservationService
}

func NewSeatHandler(s *services.ReservationService) *SeatHandler {
	return &SeatHandler{Service: s}
}

// GET /api/showtimes/:id/seats
func (h *SeatHandler) GetByShowtime(c *gin.Context) {
	showtimeID := c.Param("id")

	seats, err := h.Service.GetSeatsByShowtime(showtimeID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch seats"})
		return
	}

	// Compute summary
	available := 0
	reserved := 0
	for _, seat := range seats {
		if seat.IsReserved {
			reserved++
		} else {
			available++
		}
	}

	c.JSON(http.StatusOK, gin.H{
		"seats":     seats,
		"total":     len(seats),
		"available": available,
		"reserved":  reserved,
	})
}
