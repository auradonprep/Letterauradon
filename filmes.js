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
  {id:'f_aotc',   title:'Star Wars: Ataque dos Clones',            year:2002,
   poster:'img/aotc.jpg',   posters:['img/aotc-2.jpg','img/aotc-3.jpg']},

  {id:'f_cmbyn',  title:'Me Chame Pelo Seu Nome',                  year:2017,
   poster:'img/cmbyn.jpg',  posters:['img/cmbyn-2.jpg','img/cmbyn-3.jpg']},

  {id:'f_bones',  title:'Bones and All',                           year:2022,
   poster:'img/bones.jpg',  posters:['img/bones-2.jpg','img/bones-3.jpg']},

  {id:'f_django', title:'Django Livre',                            year:2012,
   poster:'img/django.jpg', posters:['img/django-2.jpg','img/django-3.jpg']},

  {id:'f_duna', title:'Duna', year:2021,
    poster:'imagens/ficção científica/Dune/Dune (2021)1.jpg',
    posters:['imagens/ficção científica/Dune/Dune (2021)2.jpg','imagens/ficção científica/Dune/Dune (2021)3.jpg']},

  {id:'f_lotr',   title:'O Senhor dos Anéis: A Sociedade do Anel', year:2001,
   poster:'img/lotr.jpg',   posters:['img/lotr-2.jpg','img/lotr-3.jpg']},

  {id:'f_pp',     title:'Harry Potter e a Pedra Filosofal', year:2001,
   poster:'imagens/fantasia/HP/HarryPotter(2001)1.jpg',     posters:['imagens/fantasia/HP/HarryPotter(2001)2.jpg']},

  /* ↓ adicione os novos filmes aqui */

];