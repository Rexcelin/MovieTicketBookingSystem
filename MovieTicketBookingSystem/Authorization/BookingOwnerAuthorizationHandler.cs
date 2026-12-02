using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using MovieTicketBookingSystem.Models;

namespace MovieTicketBookingSystem.Authorization;

public class BookingOwnerAuthorizationHandler
    : AuthorizationHandler<BookingOwnerRequirement, Booking>
{
    protected override Task HandleRequirementAsync(
        AuthorizationHandlerContext context,
        BookingOwnerRequirement requirement,
        Booking booking)
    {
        // 1. Admin can access any booking.
        if (context.User.IsInRole("Admin"))
        {
            context.Succeed(requirement);
            return Task.CompletedTask;
        }

        // 2. Get the authenticated user's ID from the JWT claims.
        string? currentUserId =
            context.User.FindFirstValue(ClaimTypes.NameIdentifier);

        // 3. Check whether the logged-in user owns this booking.
        if (!string.IsNullOrWhiteSpace(currentUserId) &&
            booking.UserId == currentUserId)
        {
            context.Succeed(requirement);
        }

        // If neither condition matches, authorization fails.
        return Task.CompletedTask;
    }
}