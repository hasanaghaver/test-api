using OnixAPI.Dto;
using OnixAPI.Models;

namespace OnixAPI.Mapper
{
    public class MapperProfile : AutoMapper.Profile
    {
        public MapperProfile()
        {
            CreateMap<Tool, CreateToolDto>().ReverseMap()
                .ForMember(dest => dest.Image, opt => opt.Ignore());

        }
    }
}
