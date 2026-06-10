using ECommerceAPI.Models;
using ECommerceAPI.Repository.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace ECommerceAPI.Repository
{
    public class OrderRepository : IOrderRepository
    {
        private readonly Data.ApplicationDbContext _context;
        public OrderRepository(Data.ApplicationDbContext context) => _context = context;

        public async Task<IEnumerable<Order>> GetByUserIdAsync(int userId) =>
            await _context.Orders
                .Include(o => o.OrderItems)
                    .ThenInclude(oi => oi.Product)
                .Include(o => o.User)
                .Where(o => o.UserId == userId)
                .ToListAsync();

        public async Task<Order?> GetByIdAsync(int orderId) =>
            await _context.Orders
                .Include(o => o.OrderItems)
                    .ThenInclude(oi => oi.Product)
                .Include(o => o.User)
                .FirstOrDefaultAsync(o => o.Id == orderId);

        public async Task<Order> AddAsync(Order order)
        {
            _context.Orders.Add(order);
            await _context.SaveChangesAsync();
            return order;
        }

        public async Task<Order> UpdateAsync(Order order)
        {
            _context.Orders.Update(order);
            await _context.SaveChangesAsync();
            return order;
        }

        public async Task<bool> DeleteAsync(int orderId)
        {
            var order = await _context.Orders.FindAsync(orderId);
            if (order == null) return false;
            _context.Orders.Remove(order);
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<IEnumerable<Order>> GetAllAsync() =>
            await _context.Orders
                .Include(o => o.OrderItems)
                    .ThenInclude(oi => oi.Product)
                .Include(o => o.User)
                .ToListAsync();
    }
}
