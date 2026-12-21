<template>
  <q-page class="config-page quest-page">
    <div class="page-content quest-content">
      <div class="page-heading">
        <div class="heading-icon crest"><q-icon name="settings" size="30px" /></div>
        <div>
          <div class="eyebrow">Sua conta</div>
          <h1>Configurações</h1>
          <p>Atualize seu perfil e escolha suas preferências de uso.</p>
        </div>
      </div>

      <div class="config-grid">
        <q-card flat bordered class="config-card">
          <q-card-section>
            <h2><q-icon class="crest" name="mdi-account-outline" />Perfil</h2>
            <p class="text-grey-7">Dados exibidos no seu espaço de aventura.</p>
            <div class="row items-center q-mb-lg">
              <q-avatar size="64px">
                <img :src="avatarUrl" alt="Foto do perfil" />
              </q-avatar>
              <div class="col q-ml-md profile-details">
                <div class="row items-center q-gutter-sm">
                  <span class="text-weight-bold">{{ name || 'Aventureiro' }}</span>
                  <q-badge class="dm-badge" label="DM" />
                </div>
                <div class="text-grey-7">{{ email }}</div>
              </div>
            </div>
            <input
              ref="avatarInput"
              class="avatar-input"
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              aria-label="Selecionar foto do perfil"
              @change="changeAvatar"
            />
            <q-btn
              outline
              no-caps
              text-color="quest-gold"
              icon="photo_camera"
              label="Alterar foto"
              class="q-mb-lg"
              @click="avatarInput.click()"
            />
            <p
              v-if="feedback"
              role="status"
              :class="feedbackError ? 'text-negative' : 'text-positive'"
            >
              {{ feedback }}
            </p>
            <q-form @submit.prevent="saveProfile">
              <q-input
                v-model="name"
                dark
                outlined
                label="Nome de exibição"
                class="q-mb-md"
                maxlength="60"
                ><template #prepend><q-icon name="mdi-account-outline" /></template
              ></q-input>
              <q-input
                :model-value="email"
                dark
                outlined
                label="E-mail"
                readonly
                hint="E-mail usado no login atual"
                class="q-mb-lg"
                ><template #prepend><q-icon name="mdi-email-outline" /></template
              ></q-input>
              <q-btn
                type="submit"
                color="quest-gold"
                icon="check_circle_outline"
                no-caps
                label="Salvar perfil"
              />
            </q-form>
          </q-card-section>
        </q-card>

        <div class="config-side">
          <q-card flat bordered class="config-card q-mb-md">
            <q-card-section>
              <h2><q-icon class="crest" name="mdi-shield-key-outline" />Acesso à conta</h2>
              <p class="text-grey-7">Gerencie os dados usados para acessar sua conta.</p>
              <div class="row q-gutter-sm">
                <q-btn
                  outline
                  no-caps
                  text-color="quest-gold"
                  label="Alterar e-mail"
                  @click="openEmailDialog"
                />
                <q-btn
                  outline
                  no-caps
                  text-color="quest-gold"
                  label="Alterar senha"
                  @click="openPasswordDialog"
                />
              </div>
            </q-card-section>
          </q-card>
          <q-card flat bordered class="config-card preferences-card">
            <q-card-section>
              <h2><q-icon class="crest" name="mdi-tune" />Preferências</h2>
              <p class="text-grey-7">Configurações planejadas para próximas versões.</p>
              <div class="preference-row">
                <q-icon name="notifications" color="secondary" size="22px" /><span
                  >Lembretes de sessões</span
                ><q-badge color="grey-7" label="Em breve" />
              </div>
              <div class="preference-row">
                <q-icon name="view_compact" color="secondary" size="22px" /><span
                  >Visualização compacta</span
                ><q-badge color="grey-7" label="Em breve" />
              </div>
            </q-card-section>
          </q-card>
        </div>
        <q-card flat bordered class="config-card about-card">
          <q-card-section>
            <h2><q-icon class="crest" name="mdi-information-outline" />Sobre o QuestBoard</h2>
            <p class="text-grey-7 q-mb-none">
              Espaço para reunir campanhas, sessões e decisões do seu grupo. Versão 0.0.1.
            </p>
          </q-card-section>
        </q-card>
      </div>
    </div>
    <q-dialog v-model="emailDialog">
      <q-card class="account-dialog quest-dialog">
        <q-form @submit.prevent="openConfirmation('email')">
          <q-card-section>
            <h2><q-icon class="crest" name="mdi-email-outline" />Alterar e-mail</h2>
            <p class="dialog-description">
              Confirme o novo e-mail para atualizá-lo neste navegador.
            </p>
            <q-input
              v-model.trim="newEmail"
              dark
              outlined
              type="email"
              label="Novo e-mail"
              autocomplete="email"
              :rules="[validateEmail]"
              ><template #prepend><q-icon name="mdi-email-outline" /></template
            ></q-input>
            <q-input
              v-model.trim="confirmationEmail"
              dark
              outlined
              type="email"
              label="Confirme o novo e-mail"
              autocomplete="off"
              reactive-rules
              :rules="[(value) => validateEmailConfirmation(value, newEmail)]"
              ><template #prepend><q-icon name="mdi-email-outline" /></template
            ></q-input>
          </q-card-section>
          <q-card-actions align="right">
            <q-btn v-close-popup flat no-caps label="Cancelar" />
            <q-btn type="submit" color="quest-gold" no-caps label="Confirmar alteração" />
          </q-card-actions>
        </q-form>
      </q-card>
    </q-dialog>
    <q-dialog v-model="passwordDialog">
      <q-card class="account-dialog quest-dialog">
        <q-form @submit.prevent="openConfirmation('password')">
          <q-card-section>
            <h2><q-icon class="crest" name="mdi-lock-outline" />Alterar senha</h2>
            <p class="dialog-description">
              A alteração de senha estará disponível quando a autenticação da conta for
              implementada.
            </p>
            <q-input
              v-model="currentPassword"
              dark
              outlined
              type="password"
              label="Senha atual"
              autocomplete="current-password"
              :rules="[(value) => !!value || 'Informe sua senha atual.']"
              ><template #prepend><q-icon name="mdi-lock-outline" /></template
            ></q-input>
            <q-input
              v-model="newPassword"
              dark
              outlined
              type="password"
              label="Nova senha"
              autocomplete="new-password"
              :rules="[(value) => !!value || 'Informe a nova senha.']"
              ><template #prepend><q-icon name="mdi-lock-outline" /></template
            ></q-input>
            <q-input
              v-model="confirmationPassword"
              dark
              outlined
              type="password"
              label="Confirme a nova senha"
              autocomplete="new-password"
              reactive-rules
              :rules="[
                (value) => !!value || 'Confirme a nova senha.',
                (value) => value === newPassword || 'As senhas não coincidem.',
              ]"
              ><template #prepend><q-icon name="mdi-lock-outline" /></template
            ></q-input>
            <p v-if="passwordFeedback" role="status" class="dialog-description q-mb-none">
              {{ passwordFeedback }}
            </p>
          </q-card-section>
          <q-card-actions align="right">
            <q-btn v-close-popup flat no-caps label="Cancelar" />
            <q-btn type="submit" color="quest-gold" no-caps label="Confirmar alteração" />
          </q-card-actions>
        </q-form>
      </q-card>
    </q-dialog>
    <q-dialog v-model="confirmationDialog">
      <q-card class="account-dialog quest-dialog">
        <q-card-section>
          <h2>
            {{
              confirmationType === 'email'
                ? 'Confirmar alteração de e-mail'
                : 'Confirmar alteração de senha'
            }}
          </h2>
          <p v-if="confirmationType === 'email'" class="dialog-description q-mb-none">
            Deseja atualizar o e-mail neste navegador para <strong>{{ newEmail }}</strong
            >?
          </p>
          <p v-else class="dialog-description q-mb-none">
            Deseja confirmar esta ação? A alteração de senha ainda não está disponível.
          </p>
        </q-card-section>
        <q-card-actions align="right">
          <q-btn v-close-popup flat no-caps label="Voltar" />
          <q-btn color="quest-gold" no-caps label="Confirmar" @click="confirmAction" />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { avatarUrl, refreshAvatar, saveAvatar } from '@/composables/profileAvatar.js'

const email = ref(localStorage.getItem('email') || 'E-mail não informado')
const emailDialog = ref(false)
const passwordDialog = ref(false)
const confirmationDialog = ref(false)
const confirmationType = ref('')
const newEmail = ref('')
const confirmationEmail = ref('')
const currentPassword = ref('')
const newPassword = ref('')
const confirmationPassword = ref('')
const passwordFeedback = ref('')
const name = ref(localStorage.getItem('displayName') || '')
const avatarInput = ref(null)
const feedback = ref('')
const feedbackError = ref(false)

onMounted(refreshAvatar)

async function changeAvatar(event) {
  const file = event.target.files?.[0]
  event.target.value = ''
  if (!file) return

  if (!['image/png', 'image/jpeg', 'image/webp', 'image/gif'].includes(file.type)) {
    feedbackError.value = true
    feedback.value = 'Escolha uma imagem PNG, JPEG, WebP ou GIF.'
    return
  }
  if (file.size > 5 * 1024 * 1024) {
    feedbackError.value = true
    feedback.value = 'A imagem deve ter no máximo 5 MB.'
    return
  }

  let bitmap
  try {
    bitmap = await createImageBitmap(file)
    const canvas = document.createElement('canvas')
    canvas.width = 320
    canvas.height = 320
    const context = canvas.getContext('2d')
    const cropSize = Math.min(bitmap.width, bitmap.height)
    context.fillStyle = '#ffffff'
    context.fillRect(0, 0, 320, 320)
    context.drawImage(
      bitmap,
      (bitmap.width - cropSize) / 2,
      (bitmap.height - cropSize) / 2,
      cropSize,
      cropSize,
      0,
      0,
      320,
      320,
    )
    saveAvatar(canvas.toDataURL('image/jpeg', 0.85))
    feedbackError.value = false
    feedback.value = 'Foto atualizada neste navegador.'
  } catch {
    feedbackError.value = true
    feedback.value = 'Não foi possível atualizar a foto.'
  } finally {
    bitmap?.close()
  }
}

function openEmailDialog() {
  newEmail.value = email.value === 'E-mail não informado' ? '' : email.value
  confirmationEmail.value = ''
  emailDialog.value = true
}

function openPasswordDialog() {
  currentPassword.value = ''
  newPassword.value = ''
  confirmationPassword.value = ''
  passwordFeedback.value = ''
  passwordDialog.value = true
}

function openConfirmation(type) {
  confirmationType.value = type
  confirmationDialog.value = true
}

function confirmAction() {
  confirmationDialog.value = false
  if (confirmationType.value === 'email') confirmEmailChange()
  else confirmPasswordChange()
}

function confirmPasswordChange() {
  passwordFeedback.value =
    'Nenhuma senha foi alterada. Esta funcionalidade ainda não está disponível.'
}

function validateEmail(value) {
  if (!value || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'Informe um e-mail válido.'
  if (value.toLowerCase() === email.value.toLowerCase())
    return 'Informe um e-mail diferente do atual.'
  return true
}

function validateEmailConfirmation(value, original) {
  if (!value) return 'Confirme o novo e-mail.'
  return value.toLowerCase() === original.toLowerCase() || 'Os e-mails não coincidem.'
}

function confirmEmailChange() {
  if (
    validateEmail(newEmail.value) !== true ||
    validateEmailConfirmation(confirmationEmail.value, newEmail.value) !== true
  )
    return
  try {
    const oldAvatar = localStorage.getItem(
      `questboard:avatar:${localStorage.getItem('email') || 'guest'}`,
    )
    const newAvatarKey = `questboard:avatar:${newEmail.value}`
    if (oldAvatar && !localStorage.getItem(newAvatarKey))
      localStorage.setItem(newAvatarKey, oldAvatar)
    localStorage.setItem('email', newEmail.value)
    email.value = newEmail.value
    refreshAvatar()
    emailDialog.value = false
    feedbackError.value = false
    feedback.value = 'E-mail atualizado neste navegador.'
  } catch {
    feedbackError.value = true
    feedback.value = 'Não foi possível atualizar o e-mail neste navegador.'
    emailDialog.value = false
  }
}

function saveProfile() {
  localStorage.setItem('displayName', name.value.trim())
  name.value = name.value.trim()
  feedbackError.value = false
  feedback.value = 'Perfil salvo neste navegador.'
}
</script>

<style scoped lang="scss">
.config-page {
  background: #190b28;
  min-height: 100vh;
}
.page-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 36px 32px 64px;
}
.config-grid {
  display: grid;
  grid-template-columns: 1.2fr 1fr;
  gap: 16px;
  align-items: stretch;
}
.config-side {
  display: flex;
  flex-direction: column;
}
.preferences-card {
  flex: 1;
}
.config-card {
  border-color: #4a365a;
  background: #271637;
  border-radius: 14px;
}
.about-card {
  grid-column: 1 / -1;
}
.config-card :deep(.q-card__section) {
  padding: 24px;
}
h2 {
  font-size: 21px;
  font-weight: 700;
  margin: 0 0 4px;
}
.config-card p {
  margin-top: 0;
}
.preference-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 0;
  border-top: 1px solid #4a365a;
}
.preference-row span {
  flex: 1;
}
.avatar-input {
  display: none;
}
.dm-badge {
  color: #190b28;
  background: #dbb86f;
  font-weight: 700;
}
.account-dialog {
  width: 100%;
  max-width: 480px;
  color: #f8f4fb;
  background: #271637;
  border: 1px solid #4a365a;
  border-radius: 14px;
}
.dialog-description {
  color: #b9a9c4;
}
.account-dialog h2 {
  color: #dbb86f;
}
@media (max-width: 700px) {
  .page-content {
    padding: 24px 16px 48px;
  }
  .config-grid {
    grid-template-columns: 1fr;
  }
}
</style>
