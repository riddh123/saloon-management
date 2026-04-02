using Microsoft.EntityFrameworkCore;
using LushSalonAPI.Data;
using LushSalonAPI.Services;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container
builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        // Prevent circular reference errors during JSON serialization
        options.JsonSerializerOptions.ReferenceHandler = System.Text.Json.Serialization.ReferenceHandler.IgnoreCycles;
    });

// Add Swagger/OpenAPI documentation
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// Register DbContext with SQL Server database
// The connection string is read from appsettings.json
builder.Services.AddDbContext<SalonContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

// Register Authentication Service
builder.Services.AddScoped<IAuthService, AuthService>();

// Configure CORS to allow frontend integration
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll", policy =>
    {
        policy.AllowAnyOrigin()      // Allow requests from any origin
              .AllowAnyMethod()      // Allow all HTTP methods (GET, POST, PUT, DELETE)
              .AllowAnyHeader();     // Allow all headers
    });
});

var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    var dbContext = scope.ServiceProvider.GetRequiredService<SalonContext>();
    await DemoAccountSeeder.SeedAsync(dbContext);
}

// Configure the HTTP request pipeline
if (app.Environment.IsDevelopment())
{
    // Enable Swagger UI for API documentation and testing
    app.UseSwagger();
    app.UseSwaggerUI();
}

// Enable CORS for frontend integration
app.UseCors("AllowAll");

// Enable static files for frontend (wwwroot folder)
app.UseDefaultFiles();
app.UseStaticFiles();

// Map API controllers
app.MapControllers();

app.Run();
