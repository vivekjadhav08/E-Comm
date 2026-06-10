using ECommerceAPI.Data;
using ECommerceAPI.Models;
using Microsoft.EntityFrameworkCore;
using ECommerceAPI.Repository.Interfaces;

namespace ECommerceAPI.Repository
{
    public class ProductRepository : IProductRepository
    {
        private readonly ApplicationDbContext _context;
        public ProductRepository(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<Product>> GetAllAsync()
            => await _context.Products.Include(p => p.Category).Where(p => p.IsActive).ToListAsync();

        public async Task<Product?> GetByIdAsync(int id)
            => await _context.Products.Include(p => p.Category).FirstOrDefaultAsync(p => p.Id == id && p.IsActive);

        public async Task<IEnumerable<Product>> GetByCategoryAsync(int categoryId)
            => await _context.Products.Include(p => p.Category).Where(p => p.CategoryId == categoryId && p.IsActive).ToListAsync();

        public async Task<IEnumerable<Product>> SearchAsync(string searchTerm)
        {
            var lowerSearchTerm = searchTerm.ToLower();
            return await _context.Products.Include(p => p.Category)
                .Where(p => p.IsActive && (
                    p.Name.ToLower().Contains(lowerSearchTerm) || 
                    p.Description.ToLower().Contains(lowerSearchTerm) || 
                    p.Category.Name.ToLower().Contains(lowerSearchTerm)
                ))
                .ToListAsync();
        }

        public async Task AddAsync(Product product)
        {
            _context.Products.Add(product);
            await _context.SaveChangesAsync();
        }

        public async Task UpdateAsync(Product product)
        {
            _context.Products.Update(product);
            await _context.SaveChangesAsync();
        }

        public async Task DeleteAsync(Product product)
        {
            product.IsActive = false;
            product.UpdatedAt = DateTime.Now;
            _context.Products.Update(product);
            await _context.SaveChangesAsync();
        }

        public async Task<IEnumerable<Product>> GetFeaturedAsync()
            => await _context.Products.Include(p => p.Category).Where(p => p.IsActive).OrderByDescending(p => p.CreatedAt).Take(6).ToListAsync();

        public async Task<IEnumerable<Product>> GetDiscountedAsync()
            => await _context.Products.Include(p => p.Category).Where(p => p.IsActive && p.DiscountedPrice.HasValue).ToListAsync();
    }
}