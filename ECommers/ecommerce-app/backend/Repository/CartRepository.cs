using ECommerceAPI.Models;
using ECommerceAPI.Repository.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace ECommerceAPI.Repository
{
    public class CartRepository : ICartRepository
    {
        private readonly Data.ApplicationDbContext _context;
        public CartRepository(Data.ApplicationDbContext context) => _context = context;

        public async Task<Cart?> GetByUserIdAsync(int userId) =>
            await _context.Carts
                .Include(c => c.CartItems)
                    .ThenInclude(ci => ci.Product)
                        .ThenInclude(p => p.Category)
                .FirstOrDefaultAsync(c => c.UserId == userId);

        public async Task<Cart> AddAsync(Cart cart)
        {
            _context.Carts.Add(cart);
            await _context.SaveChangesAsync();
            return cart;
        }

        public async Task<Cart> UpdateAsync(Cart cart)
        {
            _context.Carts.Update(cart);
            await _context.SaveChangesAsync();
            return cart;
        }

        public async Task<bool> DeleteAsync(int cartId)
        {
            var cart = await _context.Carts.FindAsync(cartId);
            if (cart == null) return false;
            _context.Carts.Remove(cart);
            await _context.SaveChangesAsync();
            return true;
        }
    }
}
