using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using ECommerceAPI.Data;
using ECommerceAPI.Models;
using ECommerceAPI.Helpers;
using ECommerceAPI.Services.Interfaces;

namespace ECommerceAPI.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class CategoryController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly ICategoryService _categoryService;

        public CategoryController(ApplicationDbContext context, ICategoryService categoryService)
        {
            _context = context;
            _categoryService = categoryService;
        }

        [HttpGet]
        public async Task<ActionResult<ApiResponse<IEnumerable<Category>>>> GetAllCategories()
        {
            try
            {
                var categories = await _context.Categories
                    .Where(c => c.IsActive)
                    .ToListAsync();

                return Ok(ApiResponse<IEnumerable<Category>>.SuccessResult(categories, "Categories retrieved successfully"));
            }
            catch (Exception ex)
            {
                return StatusCode(500, ApiResponse<IEnumerable<Category>>.ErrorResult("Error retrieving categories", new List<string> { ex.Message }));
            }
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<ApiResponse<Category>>> GetCategoryById(int id)
        {
            try
            {
                var category = await _context.Categories
                    .FirstOrDefaultAsync(c => c.Id == id && c.IsActive);

                if (category == null)
                    return NotFound(ApiResponse<Category>.ErrorResult("Category not found"));

                return Ok(ApiResponse<Category>.SuccessResult(category, "Category retrieved successfully"));
            }
            catch (Exception ex)
            {
                return StatusCode(500, ApiResponse<Category>.ErrorResult("Error retrieving category", new List<string> { ex.Message }));
            }
        }

        [HttpGet("all")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<ApiResponse<IEnumerable<object>>>> GetAllCategoriesAdmin()
        {
            try
            {
                var categories = await _context.Categories
                    .Include(c => c.Products)
                    .ToListAsync();
                var result = categories.Select(c => new {
                    c.Id,
                    c.Name,
                    c.Description,
                    c.IsActive,
                    ProductCount = c.Products.Count(p => p.IsActive)
                });
                return Ok(ApiResponse<IEnumerable<object>>.SuccessResult(result, "All categories retrieved successfully"));
            }
            catch (Exception ex)
            {
                return StatusCode(500, ApiResponse<IEnumerable<object>>.ErrorResult("Error retrieving categories", new List<string> { ex.Message }));
            }
        }

        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<ApiResponse<Category>>> CreateCategory(Category category)
        {
            try
            {
                category.IsActive = true;
                category.CreatedAt = DateTime.Now;

                _context.Categories.Add(category);
                await _context.SaveChangesAsync();

                return CreatedAtAction(nameof(GetCategoryById), new { id = category.Id }, 
                    ApiResponse<Category>.SuccessResult(category, "Category created successfully"));
            }
            catch (Exception ex)
            {
                return StatusCode(500, ApiResponse<Category>.ErrorResult("Error creating category", new List<string> { ex.Message }));
            }
        }

        [HttpPost("update/{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<ApiResponse<Category>>> UpdateCategory(int id, Category category)
        {
            try
            {
                var existingCategory = await _context.Categories.FindAsync(id);
                if (existingCategory == null)
                    return NotFound(ApiResponse<Category>.ErrorResult("Category not found"));

                existingCategory.Name = category.Name;
                existingCategory.Description = category.Description;

                await _context.SaveChangesAsync();

                return Ok(ApiResponse<Category>.SuccessResult(existingCategory, "Category updated successfully"));
            }
            catch (Exception ex)
            {
                return StatusCode(500, ApiResponse<Category>.ErrorResult("Error updating category", new List<string> { ex.Message }));
            }
        }

        [HttpPost("delete/{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<ApiResponse<object>>> DeleteCategory(int id)
        {
            try
            {
                var category = await _context.Categories.FindAsync(id);
                if (category == null)
                    return NotFound(ApiResponse<object>.ErrorResult("Category not found"));

                // Soft delete all products under this category
                var products = _context.Products.Where(p => p.CategoryId == id && p.IsActive);
                foreach (var product in products)
                {
                    product.IsActive = false;
                }

                category.IsActive = false;
                await _context.SaveChangesAsync();

                return Ok(ApiResponse<object>.SuccessResult(true, "Category and its products deleted successfully"));
            }
            catch (Exception ex)
            {
                return StatusCode(500, ApiResponse<object>.ErrorResult("Error deleting category", new List<string> { ex.Message }));
            }
        }
    }
} 