using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace Api__Atividade.Models
{
    public class MusicaFormDto
    {
        public IFormFile Imagem { get; set; }
        public IFormFile MusicaArquivo { get; set; }
        public string Nome { get; set; }
        public string Artista { get; set; }
        public int Duracao { get; set; }
        public string Genero { get; set; }
    }
}