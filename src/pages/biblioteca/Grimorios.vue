<template>
  <q-page class="quest-page">
    <div class="page-content quest-content">
      <div class="page-heading">
        <div class="heading-icon crest"><q-icon name="menu_book" size="30px" /></div>
        <div>
          <div class="eyebrow">Biblioteca</div>
          <h1>Grimórios</h1>
          <p>Abra um livro em outra aba ou baixe o PDF para consultar sem internet.</p>
        </div>
      </div>
      <div class="books">
        <q-card v-for="book in books" :key="book.file" flat bordered class="book">
          <img :src="`/grimorios/${book.file}.jpg`" alt="" />
          <div>
            <p class="quest-eyebrow">{{ book.system }}</p>
            <h2>{{ book.title }}</h2>
            <p class="text-grey-7">PDF · {{ book.pages }} páginas · {{ book.size }} MB</p>
            <div class="row q-gutter-sm">
              <q-btn
                unelevated
                no-caps
                color="quest-gold"
                icon="menu_book"
                label="Ler"
                :aria-label="`Ler ${book.title} em outra aba`"
                :href="`/grimorios/${book.file}.pdf`"
                target="_blank"
                rel="noopener"
              />
              <q-btn
                outline
                no-caps
                icon="download"
                label="Baixar"
                :aria-label="`Baixar ${book.title}`"
                :href="`/grimorios/${book.file}.pdf`"
                :download="`${book.file}.pdf`"
              />
            </div>
          </div>
        </q-card>
      </div>
      <q-btn
        flat
        no-caps
        class="q-mt-lg"
        icon="arrow_back"
        label="Voltar à biblioteca"
        to="/biblioteca"
      />
    </div>
  </q-page>
</template>

<script setup>
const books = [
  { file: 'terravoid', system: 'Sistema próprio', title: 'Terravoid RPG', pages: 72, size: '6,7' },
  {
    file: 'dnd-5e-livro-do-jogador',
    system: 'Dungeons & Dragons 5e',
    title: 'Livro do Jogador',
    pages: 315,
    size: '21,9',
  },
]
</script>

<style scoped lang="scss">
.books {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 440px), 1fr));
  gap: 20px;
}
.book {
  display: flex;
  align-items: center;
  gap: 24px;
  padding: 24px;
  img {
    width: 140px;
    border-radius: 5px;
    box-shadow: 0 8px 20px #10051e99;
  }
  .quest-eyebrow {
    margin-bottom: 10px;
    color: var(--gold);
  }
}
@media (max-width: 490px) {
  .book {
    flex-direction: column;
    text-align: center;
    h2,
    .row {
      justify-content: center;
    }
    h2::after {
      display: none;
    }
  }
}
</style>
