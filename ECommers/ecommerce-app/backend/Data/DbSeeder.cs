using ECommerceAPI.Models;
using Microsoft.EntityFrameworkCore;

namespace ECommerceAPI.Data
{
    public static class DbSeeder
    {
        public static void SeedData(ApplicationDbContext context)
        {
            // Seed Categories
            if (!context.Categories.Any())
            {
                var categories = new List<Category>
                {
                    new Category { Name = "Electronics", Description = "Electronic devices and gadgets" },
                    new Category { Name = "Clothing", Description = "Fashion and apparel" },
                    new Category { Name = "Books", Description = "Books and literature" },
                    new Category { Name = "Home & Garden", Description = "Home improvement and garden supplies" },
                    new Category { Name = "Sports", Description = "Sports equipment and accessories" }
                };

                context.Categories.AddRange(categories);
                context.SaveChanges();
            }

            // Seed Products
            if (!context.Products.Any())
            {
                var products = new List<Product>
                {
                    new Product
                    {
                        Name = "iPhone 15 Pro",
                        Description = "Latest iPhone with advanced features",
                        Price = 82999.00m,
                        StockQuantity = 50,
                        ImageUrl = "https://picsum.photos/300/300?random=1",
                        CategoryId = 1,
                        IsActive = true
                    },
                    new Product
                    {
                        Name = "Samsung Galaxy S24",
                        Description = "Premium Android smartphone",
                        Price = 74999.00m,
                        StockQuantity = 40,
                        ImageUrl = "https://picsum.photos/300/300?random=2",
                        CategoryId = 1,
                        IsActive = true
                    },
                    new Product
                    {
                        Name = "Nike Air Max",
                        Description = "Comfortable running shoes",
                        Price = 10999.00m,
                        DiscountedPrice = 8299.00m,
                        StockQuantity = 100,
                        ImageUrl = "https://picsum.photos/300/300?random=3",
                        CategoryId = 2,
                        IsActive = true
                    },
                    new Product
                    {
                        Name = "The Great Gatsby",
                        Description = "Classic American novel by F. Scott Fitzgerald",
                        Price = 1099.00m,
                        StockQuantity = 200,
                        ImageUrl = "https://picsum.photos/300/300?random=4",
                        CategoryId = 3,
                        IsActive = true
                    },
                    new Product
                    {
                        Name = "Garden Tool Set",
                        Description = "Complete set of essential garden tools",
                        Price = 7499.00m,
                        StockQuantity = 30,
                        ImageUrl = "https://picsum.photos/300/300?random=5",
                        CategoryId = 4,
                        IsActive = true
                    },
                    new Product
                    {
                        Name = "Yoga Mat",
                        Description = "Premium non-slip yoga mat",
                        Price = 2499.00m,
                        StockQuantity = 75,
                        ImageUrl = "https://picsum.photos/300/300?random=6",
                        CategoryId = 5,
                        IsActive = true
                    }
                };

                context.Products.AddRange(products);
                context.SaveChanges();
            }

            // Seed Admin User
            if (!context.Users.Any(u => u.Email == "admin@ecommerce.com"))
            {
                var adminUser = new User
                {
                    FirstName = "Admin",
                    LastName = "User",
                    Email = "admin@ecommerce.com",
                    PasswordHash = BCrypt.Net.BCrypt.HashPassword("Admin123!"),
                    Role = "Admin",
                    IsActive = true
                };

                context.Users.Add(adminUser);
                context.SaveChanges();

                // Create cart for admin user
                var adminCart = new Cart
                {
                    UserId = adminUser.Id
                };

                context.Carts.Add(adminCart);
                context.SaveChanges();
            }

            // Seed Test Customer
            if (!context.Users.Any(u => u.Email == "customer@test.com"))
            {
                var customerUser = new User
                {
                    FirstName = "John",
                    LastName = "Doe",
                    Email = "customer@test.com",
                    PasswordHash = BCrypt.Net.BCrypt.HashPassword("Customer123!"),
                    PhoneNumber = "123-456-7890",
                    Address = "123 Main St, City, State 12345",
                    Role = "Customer",
                    IsActive = true
                };

                context.Users.Add(customerUser);
                context.SaveChanges();

                // Create cart for customer user
                var customerCart = new Cart
                {
                    UserId = customerUser.Id
                };

                context.Carts.Add(customerCart);
                context.SaveChanges();
            }

            // Seed Sample Orders
            if (!context.Orders.Any())
            {
                var customerUser = context.Users.FirstOrDefault(u => u.Email == "customer@test.com");
                var products = context.Products.ToList();

                if (customerUser != null && products.Any())
                {
                    var orders = new List<Order>
                    {
                        new Order
                        {
                            UserId = customerUser.Id,
                            OrderNumber = "ORD001",
                            Status = "Pending",
                            TotalAmount = 82999.00m,
                            ShippingAddress = "123 Main St, City, State 12345",
                            PhoneNumber = "123-456-7890",
                            Notes = "Please deliver in the morning",
                            OrderDate = DateTime.Now.AddDays(-5),
                            OrderItems = new List<OrderItem>
                            {
                                new OrderItem
                                {
                                    ProductId = products[0].Id, // iPhone 15 Pro
                                    Quantity = 1,
                                    UnitPrice = 82999.00m,
                                    TotalPrice = 82999.00m
                                }
                            }
                        },
                        new Order
                        {
                            UserId = customerUser.Id,
                            OrderNumber = "ORD002",
                            Status = "Delivered",
                            TotalAmount = 10999.00m,
                            ShippingAddress = "123 Main St, City, State 12345",
                            PhoneNumber = "123-456-7890",
                            OrderDate = DateTime.Now.AddDays(-10),
                            DeliveredDate = DateTime.Now.AddDays(-3),
                            OrderItems = new List<OrderItem>
                            {
                                new OrderItem
                                {
                                    ProductId = products[2].Id, // Nike Air Max
                                    Quantity = 1,
                                    UnitPrice = 10999.00m,
                                    TotalPrice = 10999.00m
                                }
                            }
                        },
                        new Order
                        {
                            UserId = customerUser.Id,
                            OrderNumber = "ORD003",
                            Status = "Processing",
                            TotalAmount = 2499.00m,
                            ShippingAddress = "123 Main St, City, State 12345",
                            PhoneNumber = "123-456-7890",
                            OrderDate = DateTime.Now.AddDays(-2),
                            ProcessingDate = DateTime.Now.AddDays(-1),
                            OrderItems = new List<OrderItem>
                            {
                                new OrderItem
                                {
                                    ProductId = products[5].Id, // Yoga Mat
                                    Quantity = 1,
                                    UnitPrice = 2499.00m,
                                    TotalPrice = 2499.00m
                                }
                            }
                        },
                        new Order
                        {
                            UserId = customerUser.Id,
                            OrderNumber = "ORD004",
                            Status = "Cancelled",
                            TotalAmount = 74999.00m,
                            ShippingAddress = "123 Main St, City, State 12345",
                            PhoneNumber = "123-456-7890",
                            OrderDate = DateTime.Now.AddDays(-7),
                            CancelledDate = DateTime.Now.AddDays(-6),
                            OrderItems = new List<OrderItem>
                            {
                                new OrderItem
                                {
                                    ProductId = products[1].Id, // Samsung Galaxy S24
                                    Quantity = 1,
                                    UnitPrice = 74999.00m,
                                    TotalPrice = 74999.00m
                                }
                            }
                        },
                        new Order
                        {
                            UserId = customerUser.Id,
                            OrderNumber = "ORD005",
                            Status = "Shipped",
                            TotalAmount = 1099.00m,
                            ShippingAddress = "123 Main St, City, State 12345",
                            PhoneNumber = "123-456-7890",
                            OrderDate = DateTime.Now.AddDays(-1),
                            ShippedDate = DateTime.Now,
                            EstimatedDeliveryDate = DateTime.Now.AddDays(5),
                            OrderItems = new List<OrderItem>
                            {
                                new OrderItem
                                {
                                    ProductId = products[3].Id, // The Great Gatsby
                                    Quantity = 1,
                                    UnitPrice = 1099.00m,
                                    TotalPrice = 1099.00m
                                }
                            }
                        }
                    };

                    context.Orders.AddRange(orders);
                    context.SaveChanges();
                }
            }
        }
    }
} 