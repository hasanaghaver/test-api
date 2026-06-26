using FluentValidation;
using OnixAPI.Dto;
using OnixAPI.Utilities.Enums;
using OnixAPI.Utilities.Extensions;

namespace OnixAPI.Validators.Tool
{
    public class ToolCreateValidator : AbstractValidator<CreateToolDto>
    {
        public ToolCreateValidator()
        {
            RuleFor(x => x.Title)
                .NotEmpty().WithMessage("Title is required.")
                .MaximumLength(20).WithMessage("Title must not exceed 20 characters.");

            RuleFor(x => x.Subtitle)
                .NotEmpty().WithMessage("Subtitle is required!.")
                .MaximumLength(20).WithMessage("Subtitle must not exceed 20 characters.");

            RuleFor(x => x.Image)
                .NotNull().WithMessage("Image is required.")
                .Must(file => file.Length > 0).WithMessage("Image file must not be empty.")
                .DependentRules(() =>
                {
                    RuleFor(x => x.Image)
                   .Must(file => file.CheckFileType("image/")).WithMessage("File type must be image")
                   .Must(file => file.CheckFileSize(FileSize.Mb, 2)).WithMessage("File size must be less than 2Mb");
                });
        }
    }
}
