using ECommerceAPI.Models;
using ECommerceAPI.Repository.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace ECommerceAPI.Repository
{
    public class CategoryRepository : ICategoryRepository
    {
        private readonly Data.ApplicationDbContext _context;
        public CategoryRepository(Data.ApplicationDbContext context) => _context = context;

        public async Task<IEnumerable<Category>> GetAllAsync() =>
            await _context.Categories.Where(c => c.IsActive).ToListAsync();

        public async Task<Category?> GetByIdAsync(int id) =>
            await _context.Categories.FirstOrDefaultAsync(c => c.Id == id && c.IsActive);

        public async Task<Category> AddAsync(Category category)
        {
            _context.Categories.Add(category);
            await _context.SaveChangesAsync();
            return category;
        }

        public async Task<Category> UpdateAsync(Category category)
        {
            _context.Categories.Update(category);
            await _context.SaveChangesAsync();
            return category;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var category = await _context.Categories.FindAsync(id);
            if (category == null) return false;
            category.IsActive = false;
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<bool> ExistsAsync(int id) =>
            await _context.Categories.AnyAsync(c => c.Id == id && c.IsActive);
    }
}
