using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MovieTicketBookingSystem.DTOs.Bookings;
using MovieTicketBookingSystem.Repositories.Interfaces;
using MovieTicketBookingSystem.Authorization;
using MovieTicketBookingSystem.Services.Interfaces;

namespace MovieTicketBookingSystem.Controllers;

[Route("api/[controller]")]
[ApiController]
[Authorize(Policy = "AdminOrCustomer")]
public class BookingsController : ControllerBase
{
    private readonly IBookingService _bookingService;
    private readonly IBookingRepository _bookingRepository;
    private readonly IAuthorizationService _authorizationService;

    public BookingsController(
        IBookingService bookingService,
        IBookingRepository bookingRepository,
        IAuthorizationService authorizationService)
    {
        _bookingService = bookingService;
        _bookingRepository = bookingRepository;
        _authorizationService = authorizationService;
    }

    private string? GetCurrentUserId()
    {
        return User.FindFirstValue(ClaimTypes.NameIdentifier);
    }

    private bool IsAdmin()
    {
        return User.IsInRole("Admin");
    }

    // POST: api/bookings
    // Admin and Customer can create bookings for their own accounts.
    [HttpPost]
    public async Task<IActionResult> CreateBooking(
        [FromBody] CreateBookingRequest request)
    {
        try
        {
            var userId = GetCurrentUserId();

            if (string.IsNullOrWhiteSpace(userId))
                return Unauthorized();

            var booking = await _bookingService.CreateBookingAsync(
                request,
                userId);

            return CreatedAtAction(
                nameof(GetBookingById),
                new { id = booking.BookingId },
                booking);
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { message = ex.Message });
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(new { message = ex.Message });
        }
    }

    // GET: api/bookings
    // Admin: all bookings
    // Customer: own bookings only
    [HttpGet]
    public async Task<IActionResult> GetAllBookings()
    {
        var userId = IsAdmin() ? null : GetCurrentUserId();

        if (string.IsNullOrWhiteSpace(userId) && !IsAdmin())
            return Unauthorized();

        var bookings = await _bookingService.GetAllBookingsAsync(userId);

        return Ok(bookings);
    }

    // GET: api/bookings/1
    // Admin: any booking
    // Customer: own booking only
    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetBookingById(int id)
    {
        try
        {
            var userId = IsAdmin() ? null : GetCurrentUserId();

            if (string.IsNullOrWhiteSpace(userId) && !IsAdmin())
                return Unauthorized();

            var booking = await _bookingService.GetBookingByIdAsync(
                id,
                userId);

            if (booking == null)
            {
                return NotFound(new
                {
                    message = "Booking not found."
                });
            }

            return Ok(booking);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    // PUT: api/bookings/1/cancel
    [HttpPut("{id:int}/cancel")]
    public async Task<IActionResult> CancelBooking(int id)
    {
        if (id <= 0)
        {
            return BadRequest(new
            {
                message = "Invalid booking ID."
            });
        }

        // Load the booking resource.
        var booking = await _bookingRepository.GetByIdAsync(id);

        // Return 404 if the booking does not exist.
        if (booking == null)
        {
            return NotFound(new
            {
                message = "Booking not found."
            });
        }

        // Perform custom resource-based authorization.
        var authorizationResult =
            await _authorizationService.AuthorizeAsync(
                User,
                booking,
                "BookingOwner");

        // Hide bookings belonging to other customers.
        if (!authorizationResult.Succeeded)
        {
            return NotFound(new
            {
                message = "Booking not found."
            });
        }

        try
        {
            // Admin can cancel any booking.
            // Customers can cancel only their own booking.
            string? userId = IsAdmin() ? null : GetCurrentUserId();

            bool cancelled = await _bookingService.CancelBookingAsync(
                id,
                userId);

            if (!cancelled)
            {
                return NotFound(new
                {
                    message = "Booking not found."
                });
            }

            return Ok(new
            {
                message = "Booking cancelled successfully."
            });
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(new
            {
                message = ex.Message
            });
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new
            {
                message = ex.Message
            });
        }
    }
}