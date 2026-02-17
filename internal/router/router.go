package router

import (
	"github.com/gin-gonic/gin"
	"github.com/seatsync/seatsync/internal/config"
	"github.com/seatsync/seatsync/internal/handlers"
	"github.com/seatsync/seatsync/internal/middleware"
	"github.com/seatsync/seatsync/internal/services"
	"gorm.io/gorm"
)

func Setup(db *gorm.DB, cfg *config.Config) *gin.Engine {
	r := gin.Default()

	// CORS middleware
	r.Use(func(c *gin.Context) {
		c.Header("Access-Control-Allow-Origin", "*")
		c.Header("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS")
		c.Header("Access-Control-Allow-Headers", "Origin, Content-Type, Authorization")
		if c.Request.Method == "OPTIONS" {
			c.AbortWithStatus(204)
			return
		}
		c.Next()
	})

	// Health check
	r.GET("/health", func(c *gin.Context) {
		c.JSON(200, gin.H{"status": "ok", "service": "SeatSync"})
	})

	// Initialize services
	authService := services.NewAuthService(db, cfg)
	userService := services.NewUserService(db)
	movieService := services.NewMovieService(db)
	showtimeService := services.NewShowtimeService(db)
	reservationService := services.NewReservationService(db)

	// Initialize handlers
	authHandler := handlers.NewAuthHandler(authService)
	userHandler := handlers.NewUserHandler(userService)
	movieHandler := handlers.NewMovieHandler(movieService)
	showtimeHandler := handlers.NewShowtimeHandler(showtimeService)
	seatHandler := handlers.NewSeatHandler(reservationService)
	reservationHandler := handlers.NewReservationHandler(reservationService)

	api := r.Group("/api")
	{
		// ── Auth (public) ──────────────────────────
		auth := api.Group("/auth")
		{
			auth.POST("/signup", authHandler.Signup)
			auth.POST("/login", authHandler.Login)
		}

		// ── Movies (public read, admin write) ──────
		movies := api.Group("/movies")
		{
			movies.GET("", movieHandler.GetAll)
			movies.GET("/:id", movieHandler.GetByID)
			movies.GET("/:id/showtimes", showtimeHandler.GetByMovieID)

			// Admin-only movie management
			moviesAdmin := movies.Group("")
			moviesAdmin.Use(middleware.AuthMiddleware(cfg), middleware.AdminMiddleware())
			{
				moviesAdmin.POST("", movieHandler.Create)
				moviesAdmin.PUT("/:id", movieHandler.Update)
				moviesAdmin.DELETE("/:id", movieHandler.Delete)
				moviesAdmin.POST("/:id/showtimes", showtimeHandler.Create)
			}
		}

		// ── Showtimes (admin write) ────────────────
		showtimes := api.Group("/showtimes")
		showtimes.Use(middleware.AuthMiddleware(cfg))
		{
			showtimes.GET("/:id/seats", seatHandler.GetByShowtime)

			showtimesAdmin := showtimes.Group("")
			showtimesAdmin.Use(middleware.AdminMiddleware())
			{
				showtimesAdmin.PUT("/:id", showtimeHandler.Update)
				showtimesAdmin.DELETE("/:id", showtimeHandler.Delete)
			}
		}

		// ── Reservations (authenticated) ───────────
		reservations := api.Group("/reservations")
		reservations.Use(middleware.AuthMiddleware(cfg))
		{
			reservations.POST("", reservationHandler.Create)
			reservations.GET("", reservationHandler.GetUserReservations)
			reservations.DELETE("/:id", reservationHandler.Cancel)
		}

		// ── Users (admin) ──────────────────────────
		users := api.Group("/users")
		users.Use(middleware.AuthMiddleware(cfg), middleware.AdminMiddleware())
		{
			users.GET("", userHandler.ListUsers)
			users.PATCH("/:id/role", userHandler.UpdateRole)
		}

		// ── Admin Reports ──────────────────────────
		admin := api.Group("/admin")
		admin.Use(middleware.AuthMiddleware(cfg), middleware.AdminMiddleware())
		{
			admin.GET("/reservations", reservationHandler.GetAllReservations)
			admin.GET("/reports", reservationHandler.GetReport)
		}
	}

	return r
}
