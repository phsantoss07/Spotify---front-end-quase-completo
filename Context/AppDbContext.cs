using System;
using System.Collections.Generic;
using System.Data.Common;
using System.Linq;
using System.Threading.Tasks;
using Api__Atividade.Models;
using Microsoft.EntityFrameworkCore;

namespace Api__Atividade.Context
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
        {
        }

        public DbSet<Musica> Musicas { get; set; }
    }
}