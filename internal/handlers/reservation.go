package handlers

import (
	"net/http"

	"github.com/gin-gonic/gin"
	"github.com/seatsync/seatsync/internal/models"
	"github.com/seatsync/seatsync/internal/services"
)

type ReservationHandler struct {
	Service *services.ReservationService
}

func NewReservationHandler(s *services.ReservationService) *ReservationHandler {
	return &ReservationHandler{Service: s}
}

// POST /api/reservations
func (h *ReservationHandler) Create(c *gin.Context) {
	userID, _ := c.Get("user_id")

	var req models.CreateReservationRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	reservation, err := h.Service.ReserveSeats(userID.(string), req)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, gin.H{"reservation": reservation})
}

// GET /api/reservations
func (h *ReservationHandler) GetUserReservations(c *gin.Context) {
	userID, _ := c.Get("user_id")

	reservations, err := h.Service.GetUserReservations(userID.(string))
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch reservations"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"reservations": reservations})
}

// DELETE /api/reservations/:id
func (h *ReservationHandler) Cancel(c *gin.Context) {
	userID, _ := c.Get("user_id")
	reservationID := c.Param("id")

	if err := h.Service.CancelReservation(userID.(string), reservationID); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Reservation cancelled successfully"})
}

// GET /api/admin/reservations
func (h *ReservationHandler) GetAllReservations(c *gin.Context) {
	reservations, err := h.Service.GetAllReservations()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch reservations"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"reservations": reservations})
}

// GET /api/admin/reports
func (h *ReservationHandler) GetReport(c *gin.Context) {
	report, err := h.Service.GetAdminReport()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to generate report"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"report": report})
}
