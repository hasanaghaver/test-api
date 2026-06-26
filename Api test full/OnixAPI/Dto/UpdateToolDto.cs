namespace OnixAPI.Dto
{
    public class UpdateToolDto
    {
        public string Subtitle { get; set; }
        public string Image { get; set; }
        public string Title { get; set; }
        public IFormFile? Photo { get; set; }
    }
}
