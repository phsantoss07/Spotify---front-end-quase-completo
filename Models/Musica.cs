using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace Api__Atividade.Models
{
    public class Musica
    {
        public int Id { get; set; }
        public string Nome { get; set; }
        public string Artista { get; set; }
        public int Duracao { get; set; }
        public string Genero { get; set; }
        public string ImagemCaminho { get; set; }
        public string MusicaCaminho { get; set; }
    }
}