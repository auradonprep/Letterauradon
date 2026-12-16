/* Catálogo de filmes do Letterauradon.

   Para adicionar um filme, copie um bloco, cole no final da lista e preencha:
   - id:      único, sem espaços (ex.: 'f_duna'). Depois que alguém resenhar o filme, NÃO mude mais o id.
   - title:   título do filme
   - year:    ano (número)
   - poster:  pôster padrão. Caminho da imagem (ex.: 'img/duna.jpg') ou '' para uma capa colorida automática
   - posters: (opcional) pôsteres alternativos para os personagens escolherem

   As imagens ficam na pasta img/, ao lado do index.html.
   Se uma imagem não for encontrada, o site mostra uma capa colorida no lugar.
   Lembre de separar cada filme com vírgula. */
window.FILMES = [

  {id:'f_duna', title:'Duna', year:2021,
    poster:'imagens/ficção científica/Dune/Dune (2021)1.jpg',
    posters:['imagens/ficção científica/Dune/Dune (2021)2.jpg','imagens/ficção científica/Dune/Dune (2021)3.jpg']},

  {id:'f_pp',     title:'Harry Potter e a Pedra Filosofal', year:2001,
   poster:'imagens/fantasia/HP/HarryPotter(2001)1.jpg',     posters:['imagens/fantasia/HP/HarryPotter(2001)2.jpg']},

  /* ↓ adicione os novos filmes aqui */

];
