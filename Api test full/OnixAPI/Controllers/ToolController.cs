using AutoMapper;
using FluentValidation;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using OnixAPI.Data;
using OnixAPI.Dto;
using OnixAPI.Models;
using OnixAPI.Utilities.Enums;
using OnixAPI.Utilities.Extensions;
using OnixAPI.Validators.Tool;
using System.ComponentModel.DataAnnotations;
using System.Threading.Tasks;
using static System.Net.Mime.MediaTypeNames;

namespace OnixAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ToolController(AppDbContext _context,
        IMapper mapper, IConfiguration _configuration,
        IWebHostEnvironment _env, IValidator<CreateToolDto> createValidator,
        IValidator<UpdateToolDto> validator) : ControllerBase
    {
        [HttpGet]
        public async Task<IActionResult> GetTools()
        {
            var tools = await _context.Tools.ToListAsync();
            return Ok(tools);
        }
        [HttpPost]
        public async Task<IActionResult> CreateTool([FromForm] CreateToolDto createToolDto)
        {

            var result = await createValidator.ValidateAsync(createToolDto);

            if (!result.IsValid)
            {
                return BadRequest(result.Errors.Select(e => new
                {
                    Property = e.PropertyName,
                    Error = e.ErrorMessage
                }));

            }

            string relativePath = _configuration["FrontendSettings:ImagePath"];
            string frontendImagePath = Path.GetFullPath(Path.Combine(_env.ContentRootPath, relativePath));


            Tool tool = mapper.Map<Tool>(createToolDto);
            tool.Image = await createToolDto.Image.CreateFile(frontendImagePath);

            await _context.Tools.AddAsync(tool);
            await _context.SaveChangesAsync();
            return Ok(tool);
        }

        [HttpGet("{id}")]
        public IActionResult GetById(int? id)
        {
            if (id is null || id <= 0) return BadRequest();

            Tool? tool = _context.Tools.FirstOrDefault(t => t.Id == id);
            if (tool == null) return NotFound();

            return Ok(tool);
        }

        [HttpDelete]
        public async Task<IActionResult> DeleteTool(int? id)
        {
            if (id is null || id <= 0) return BadRequest();
            Tool? tool = await _context.Tools.FirstOrDefaultAsync(t => t.Id == id);
            if (tool == null) return NotFound();

            string relativePath = _configuration["FrontendSettings:ImagePath"];
            string frontendImagePath = Path.GetFullPath(Path.Combine(_env.ContentRootPath, relativePath));

            tool.Image.DeleteFile(frontendImagePath);

            _context.Tools.Remove(tool);
            await _context.SaveChangesAsync();
            return NoContent();
        }

        [HttpPut]
        public async Task<IActionResult> UpdateTool(int? id, [FromForm] UpdateToolDto updateToolDto)
        {
            if (id is null || id <= 0) return BadRequest();

            var validationResult = await validator.ValidateAsync(updateToolDto);
            if (!validationResult.IsValid)
            {
                return BadRequest(new { errors = validationResult.ToDictionary() });
            }

            Tool? tool = await _context.Tools.FirstOrDefaultAsync(t => t.Id == id);

            if (tool == null) return NotFound();

            string relativePath = _configuration["FrontendSettings:ImagePath"];
            string frontendImagePath = Path.GetFullPath(Path.Combine(_env.ContentRootPath, relativePath));

            if (updateToolDto.Photo != null)
            {
                tool.Image?.DeleteFile(frontendImagePath);
                tool.Image = await updateToolDto.Photo.CreateFile(frontendImagePath);
            }

            tool.Title = updateToolDto.Title;
            tool.SubTitle = updateToolDto.Subtitle;
            await _context.SaveChangesAsync();
            return Ok(tool);
        }
    }
}
