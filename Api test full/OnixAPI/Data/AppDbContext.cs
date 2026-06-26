using Microsoft.EntityFrameworkCore;
using OnixAPI.Models;

namespace OnixAPI.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
        {
        }
        public DbSet<Tool> Tools { get; set; }
    }
}
