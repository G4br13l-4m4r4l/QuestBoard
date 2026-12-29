<template>
  <q-card flat>
    <slot />
    <q-select dark outlined label="Arma" v-model="weapon" :options="options" option-value="id" />
    <p class="description">{{ weapon.description }}</p>
    <p v-if="weapon.notes" class="hint">{{ weapon.notes }}</p>
    <div class="summary">
      {{ weapon.attribute }} ·
      {{
        dnd
          ? weapon.attack !== null
            ? 'Bônus de ataque definido'
            : weapon.proficient
              ? 'Com proficiência'
              : 'Sem proficiência'
          : 'Dano ' + values.type.toLowerCase()
      }}
    </div>
    <div class="actions">
      <q-btn
        no-caps
        unelevated
        color="quest-gold"
        :label="'Ataque ' + signed(values.attack)"
        :disable="!validAttack"
        @click="$emit('roll', { title: 'Ataque · ' + weapon.label, modifier: values.attack })"
      />
      <q-btn
        no-caps
        outline
        :label="'Dano ' + formula"
        :disable="!validDamage"
        @click="
          $emit('roll', {
            title: 'Dano · ' + weapon.label,
            quantity: weapon.quantity,
            size: weapon.size,
            modifier: values.damage,
          })
        "
      />
    </div>
    <p v-if="weapon.error" role="alert">{{ weapon.error }}</p>
    <q-expansion-item dense label="Ajustar rolagens" icon="tune" class="q-mt-sm">
      <p class="hint q-mt-sm">
        Os ajustes são salvos automaticamente para esta arma e ficha neste navegador. Deixe os bônus
        em branco para usar o cálculo da ficha.
      </p>
      <q-select
        v-model="weapon.attribute"
        dark
        outlined
        label="Atributo do ataque"
        :options="Object.keys(sheet.attributes)"
      />
      <q-checkbox
        v-if="dnd"
        v-model="weapon.proficient"
        :disable="weapon.attack !== null"
        color="amber-5"
        dark
        label="Com proficiência (+2)"
      />
      <div class="fields">
        <q-select
          v-model="weapon.quantity"
          dark
          outlined
          label="Quantidade"
          :options="quantities"
        />
        <q-select
          v-model="weapon.size"
          dark
          outlined
          label="Dado"
          :options="sides"
          :option-label="(n) => 'd' + n"
        />
      </div>
      <div class="fields">
        <q-input
          dark
          outlined
          type="number"
          label="Bônus ataque"
          :model-value="weapon.attack"
          @update:model-value="(v) => (weapon.attack = numberOrNull(v))"
        />
        <q-input
          dark
          outlined
          type="number"
          label="Bônus dano"
          :model-value="weapon.bonus"
          @update:model-value="(v) => (weapon.bonus = numberOrNull(v))"
        />
      </div>
      <p v-if="!validAttack || !validDamage" role="alert">Use bônus inteiros entre −999 e 999.</p>
      <q-btn
        flat
        no-caps
        label="Restaurar valores"
        @click="Object.assign(weapon, defaults[weapon.id])"
      />
    </q-expansion-item>
  </q-card>
</template>
<script setup>
import { ref, computed } from 'vue'
import { weaponValues } from '@/data/combatWeapons.js'
import { useWeaponSettings, validRollBonus } from '@/composables/useMobileCharacter.js'
import { signed } from '@/data/dnd5e.js'
import { sides, maxDice } from '@/composables/useDiceRoller.js'
const props = defineProps({ sheet: { type: Object, required: true } })
defineEmits(['roll'])
const dnd = props.sheet.system === 'D&D 5e'
const { defaults, options } = useWeaponSettings(props.sheet)
const weapon = ref(options.value[0])
const quantities = Array.from({ length: maxDice }, (_, i) => i + 1)
const values = computed(() => weaponValues(props.sheet, weapon.value))
const validAttack = computed(() => validRollBonus(values.value.attack))
const validDamage = computed(() => validRollBonus(values.value.damage))
const formula = computed(
  () =>
    weapon.value.quantity +
    'd' +
    weapon.value.size +
    (values.value.damage ? signed(values.value.damage) : ''),
)
function numberOrNull(value) {
  return value === '' || value == null ? null : Number(value)
}
</script>
<style scoped>
.description {
  margin: 14px 0 10px;
  padding-left: 12px;
  border-left: 2px solid #dbb86f;
  color: #e8ddee;
  line-height: 1.5;
}
.summary {
  color: #ffdf9e;
  font-size: 13px;
}
.actions,
.fields {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
  margin-top: 12px;
}
.actions .q-btn {
  padding: 4px;
  color: #ffdf9e;
}
</style>
