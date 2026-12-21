<template>
  <q-page class="quest-page session-page" :style-fn="sessionPageStyle">
    <div class="session-layout">
      <q-btn
        flat
        dense
        no-caps
        icon="arrow_back"
        label="Voltar para sessões"
        to="/sessoes"
        class="back-link"
      />

      <div>
        <div class="page-heading session-heading">
          <div class="heading-icon crest"><q-icon name="event" size="30px" /></div>
          <div>
            <h1>Nova sessão</h1>
            <p>Selecione um dia no calendário para agendar a aventura.</p>
          </div>
        </div>

        <section class="calendar-panel" aria-label="Calendário de sessões">
          <div class="calendar-toolbar">
            <div class="calendar-period" aria-live="polite">
              <q-btn
                flat
                dense
                no-caps
                :label="monthLabel"
                :aria-label="`Escolher mês, ${monthLabel}`"
                @click="calendar.setView('Months')"
              />
              <q-btn
                flat
                dense
                :label="visibleMonth.year"
                :aria-label="`Escolher ano, ${visibleMonth.year}`"
                @click="calendar.setView('Years')"
              />
            </div>
            <div class="calendar-arrows">
              <q-btn
                flat
                round
                dense
                icon="chevron_left"
                aria-label="Mês anterior"
                @click="changeMonth(true)"
              />
              <q-btn
                flat
                round
                dense
                icon="chevron_right"
                aria-label="Próximo mês"
                @click="changeMonth(false)"
              />
            </div>
          </div>

          <q-date
            ref="calendar"
            :model-value="selectedDate"
            :locale="calendarLocale"
            mask="YYYY-MM-DD"
            color="amber-4"
            text-color="dark"
            minimal
            flat
            dark
            class="session-calendar"
            @navigation="visibleMonth = $event"
            @update:model-value="openDetails"
          />
        </section>
      </div>
      <div class="session-art">
        <img :src="battleImage" alt="" width="848" height="1264" />
      </div>
    </div>

    <q-dialog v-model="detailsOpen" aria-labelledby="session-details-title">
      <q-card flat bordered class="session-dialog quest-dialog">
        <q-form @submit.prevent="createSession">
          <q-card-section>
            <h2 id="session-details-title">
              <q-icon class="crest" name="mdi-calendar-month-outline" />Detalhes da sessão
            </h2>
            <p class="session-date">{{ selectedDateLabel }}</p>
            <q-input
              v-model.trim="title"
              autofocus
              dark
              outlined
              label="Título da aventura"
              maxlength="100"
              :rules="[(value) => !!value || 'Informe o título da aventura.']"
              ><template #prepend><q-icon name="mdi-feather" /></template
            ></q-input>
            <q-input
              v-model.trim="description"
              dark
              outlined
              type="textarea"
              label="Descrição"
              maxlength="500"
              :rules="[(value) => !!value || 'Informe a descrição da aventura.']"
              ><template #prepend><q-icon name="mdi-text-box-outline" /></template
            ></q-input>
            <q-input
              v-model="time"
              dark
              outlined
              type="time"
              label="Horário"
              stack-label
              :rules="[(value) => !!value || 'Informe o horário da sessão.']"
              ><template #prepend><q-icon name="mdi-clock-outline" /></template
            ></q-input>
            <p v-if="error" role="alert" class="save-error">{{ error }}</p>
          </q-card-section>
          <q-card-actions align="right" class="dialog-actions">
            <q-btn v-close-popup flat no-caps label="Cancelar" />
            <q-btn
              unelevated
              no-caps
              color="quest-gold"
              icon="event"
              label="Agendar sessão"
              type="submit"
              :loading="saving"
            />
          </q-card-actions>
        </q-form>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup>
import { computed, ref, useTemplateRef } from 'vue'
import { useRouter } from 'vue-router'
import ptBR from 'quasar/lang/pt-BR'
import battleImage from '@/assets/battle_section.jpg'
import { formatSessionDate, saveSession } from '@/data/sessions.js'

const calendarLocale = ptBR.date
const router = useRouter()
const sessionPageStyle = (offset) => ({
  '--session-page-height': `calc(100dvh - ${offset}px)`,
  minHeight: 'var(--session-page-height)',
})
const calendar = useTemplateRef('calendar')
const today = new Date()
const visibleMonth = ref({ year: today.getFullYear(), month: today.getMonth() + 1 })
const monthLabel = computed(() => calendarLocale.months[visibleMonth.value.month - 1])
const selectedDate = ref(null)
const detailsOpen = ref(false)
const title = ref('')
const description = ref('')
const time = ref('')
const error = ref('')
const saving = ref(false)
const selectedDateLabel = computed(() =>
  selectedDate.value ? formatSessionDate(selectedDate.value) : '',
)

function changeMonth(descending) {
  calendar.value.setView('Calendar')
  calendar.value.offsetCalendar('month', descending)
}

function openDetails(date) {
  // QDate emits null when the selected day is clicked again.
  selectedDate.value = date ?? selectedDate.value
  if (!selectedDate.value) return

  title.value = ''
  description.value = ''
  time.value = ''
  error.value = ''
  detailsOpen.value = true
}

async function createSession() {
  if (saving.value) return

  saving.value = true
  error.value = ''
  try {
    saveSession({
      id: crypto.randomUUID(),
      date: selectedDate.value,
      title: title.value,
      description: description.value,
      time: time.value,
    })
  } catch {
    error.value = 'Não foi possível salvar a sessão neste navegador.'
    saving.value = false
    return
  }

  detailsOpen.value = false
  await router.replace('/sessoes')
}
</script>

<style scoped lang="scss">
.session-page {
  container: session-page / inline-size;
}
.session-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 0.65fr);
  grid-template-rows: auto minmax(0, 1fr);
  align-items: start;
  gap: clamp(8px, 2dvh, 16px) clamp(16px, 3vw, 32px);
  width: min(100%, 1040px);
  min-height: var(--session-page-height);
  margin-inline: auto;
  padding: clamp(12px, 3dvh, 32px) clamp(14px, 3vw, 32px);
}
.session-art {
  container: session-art / size;
  align-self: stretch;
  overflow: clip;
}
.session-art img {
  display: block;
  width: min(100%, calc(100cqh * 848 / 1264));
  height: auto;
  margin-inline: auto;
  border-radius: 13px;
  outline: 1px solid #665079;
  outline-offset: -1px;
}
@container session-page (max-width: 660px) {
  .session-layout {
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: auto auto minmax(0, 1fr);
  }
  .session-art img {
    max-width: 304px;
  }
}
@container session-art (max-height: 84px) {
  .session-art img {
    visibility: hidden;
  }
}
.back-link {
  grid-column: 1 / -1;
  justify-self: start;
  color: #d4c2e0;
}
.back-link :deep(.q-icon) {
  font-size: 18px;
}
.quest-page .session-heading {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 20px;
  padding-bottom: 0;
  border: 0;
}
.heading-icon {
  display: grid;
  place-items: center;
  flex: none;
  width: 54px;
  height: 54px;
}
h1 {
  font-size: clamp(28px, 4vw, 38px);
  line-height: 1.2;
  margin: 0 0 8px;
}
.page-heading p,
.save-error {
  margin: 0;
}
.calendar-panel,
.session-dialog {
  color: #f8f4fb;
  background: #271637;
  border-color: #4a365a;
  border-radius: 13px;
}
.calendar-panel {
  --day-height: clamp(26px, 5.6dvh, 46px);
  padding: clamp(10px, 2.5vw, 22px);
  border: 1px solid #4a365a;
}
.calendar-toolbar,
.calendar-period,
.calendar-arrows {
  display: flex;
  align-items: center;
}
.calendar-toolbar {
  justify-content: space-between;
  gap: 4px;
  padding-bottom: 10px;
  margin-bottom: 8px;
  border-bottom: 1px solid #4a365a;
}
.calendar-period {
  gap: 2px;
}
.calendar-period .q-btn {
  padding-inline: 6px;
  font-size: clamp(15px, 2.2vw, 19px);
  font-weight: 600;
}
.calendar-period .q-btn:last-child {
  color: #cbbbd5;
}
.calendar-arrows {
  gap: 5px;
}
.calendar-arrows .q-btn {
  color: #dbb86f;
  background: #382249;
}
.session-calendar {
  display: flex;
  width: 100%;
  min-width: 0;
  background: transparent;
}
.session-calendar :deep(.q-date__view) {
  min-height: calc(var(--day-height) * 6);
  padding: 0;
}
.session-calendar :deep(.q-date__calendar) {
  min-height: 0;
}
.session-calendar :deep(.q-date__calendar > .q-date__navigation) {
  display: none;
}
.session-calendar :deep(.q-date__calendar-weekdays) {
  height: 32px;
}
.session-calendar :deep(.q-date__calendar-weekdays > div) {
  color: #cbbbd5;
  opacity: 1;
}
.session-calendar :deep(.q-date__calendar-days-container) {
  height: auto;
  min-height: 0;
}
.session-calendar :deep(.q-date__calendar-weekdays),
.session-calendar :deep(.q-date__calendar-days) {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 4px;
}
.session-calendar :deep(.q-date__calendar-days) {
  grid-auto-rows: var(--day-height);
}
.session-calendar :deep(.q-date__calendar-weekdays > .q-date__calendar-item),
.session-calendar :deep(.q-date__calendar-days > .q-date__calendar-item) {
  width: auto !important;
  height: auto !important;
  padding: 0;
}
.session-calendar :deep(.q-date__calendar-days .q-btn) {
  width: 100%;
  height: 100%;
  min-height: 0;
  border-radius: 8px;
  background: #30203f;
}
.session-calendar :deep(.q-date__calendar-days .q-btn:focus-visible),
.calendar-toolbar .q-btn:focus-visible {
  outline: 2px solid #dbb86f;
  outline-offset: -2px;
}
.session-calendar :deep(.q-date__today) {
  box-shadow: inset 0 0 0 1px #dbb86f;
}
.session-dialog {
  width: 460px;
}
.session-dialog h2 {
  margin: 0;
  font:
    400 24px / 1.3 Georgia,
    'Times New Roman',
    serif;
}
.session-date {
  margin: 6px 0 18px;
  color: #dbb86f;
}
.save-error {
  color: #ffa7a7;
}
.dialog-actions {
  padding: 0 16px 16px;
}
@media (max-width: 480px) {
  .calendar-panel {
    --day-height: clamp(26px, 5.6dvh, 40px);
  }
  .quest-page .session-heading {
    gap: 12px;
  }
  .heading-icon {
    width: 44px;
    height: 44px;
  }
}
@media (max-height: 680px) {
  .session-layout {
    padding-block: 8px;
  }
  .quest-page .session-heading {
    margin-bottom: 8px;
  }
  .session-heading h1 {
    font-size: 24px;
    margin-bottom: 2px;
  }
  .heading-icon {
    width: 40px;
    height: 40px;
  }
  .calendar-panel {
    padding: 6px 10px;
  }
  .calendar-toolbar {
    padding-bottom: 4px;
    margin-bottom: 4px;
  }
  .session-calendar :deep(.q-date__calendar-weekdays) {
    height: 22px;
  }
}
@media (max-height: 430px) {
  .session-layout {
    padding-block: 4px;
    row-gap: 4px;
  }
  .quest-page .session-heading {
    margin-bottom: 4px;
  }
  .calendar-panel {
    --day-height: 22px;
    padding-block: 4px;
  }
  .calendar-toolbar {
    padding-bottom: 2px;
    margin-bottom: 2px;
  }
  .session-calendar :deep(.q-date__calendar-weekdays) {
    height: 18px;
  }
  .session-calendar :deep(.q-date__calendar-days) {
    row-gap: 2px;
  }
}
</style>
