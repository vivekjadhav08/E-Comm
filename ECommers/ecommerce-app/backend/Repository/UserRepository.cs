using ECommerceAPI.Data;
using ECommerceAPI.Models;
using ECommerceAPI.Repository.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace ECommerceAPI.Repository
{
    public class UserRepository : IUserRepository
    {
        private readonly ApplicationDbContext _context;
        public UserRepository(ApplicationDbContext context) => _context = context;

        public async Task<User?> GetByIdAsync(int id) =>
            await _context.Users.FirstOrDefaultAsync(u => u.Id == id && u.IsActive);

        public async Task<User?> GetByIdAsync(int id, bool includeInactive) =>
            includeInactive 
                ? await _context.Users.FirstOrDefaultAsync(u => u.Id == id)
                : await GetByIdAsync(id);

        public async Task<User?> GetByEmailAsync(string email) =>
            await _context.Users.FirstOrDefaultAsync(u => u.Email == email && u.IsActive);

        public async Task<User> AddAsync(User user)
        {
            _context.Users.Add(user);
            await _context.SaveChangesAsync();
            return user;
        }

        public async Task<User> UpdateAsync(User user)
        {
            _context.Users.Update(user);
            await _context.SaveChangesAsync();
            return user;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var user = await _context.Users.FindAsync(id);
            if (user == null) return false;
            
            // Soft delete - set IsActive to false
            user.IsActive = false;
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<IEnumerable<User>> GetAllAsync(bool includeInactive = false) =>
            includeInactive
                ? await _context.Users.ToListAsync()
                : await _context.Users.Where(u => u.IsActive).ToListAsync();
    }
}
