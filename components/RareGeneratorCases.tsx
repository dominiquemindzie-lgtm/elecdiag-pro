import { useEffect, useState } from 'react'
import {
  Badge,
  Button,
  Card,
  ClipboardList,
  H3,
  Input,
  Paragraph,
  SizableText,
  Trash2,
  XStack,
  YStack,
} from '@blinkdotnew/mobile-ui'
import { deleteRareCase, loadRareCases, saveRareCase, type RareGeneratorCase } from '@/lib/rareCases'

const emptyForm = { symptom: '', observations: '', tests: '', machine: '', contact: '' }

type FormState = typeof emptyForm

export function RareGeneratorCases() {
  const [form, setForm] = useState<FormState>(emptyForm)
  const [cases, setCases] = useState<RareGeneratorCase[]>([])
  const [notice, setNotice] = useState('')

  useEffect(() => { loadRareCases().then(setCases) }, [])

  const update = (key: keyof FormState, value: string) => setForm((current) => ({ ...current, [key]: value }))

  const submit = async () => {
    if (!form.symptom.trim() || !form.observations.trim()) {
      setNotice('Décrivez au minimum le symptôme et vos observations.')
      return
    }
    const item: RareGeneratorCase = {
      id: `${Date.now()}`,
      createdAt: new Date().toISOString(),
      symptom: form.symptom.trim(),
      observations: form.observations.trim(),
      tests: form.tests.trim() || 'Aucun test renseigné',
      machine: form.machine.trim() || 'Groupe électrogène non précisé',
      contact: form.contact.trim() || undefined,
      status: 'À analyser',
    }
    setCases(await saveRareCase(item))
    setForm(emptyForm)
    setNotice('Cas enregistré localement pour analyse.')
  }

  const remove = async (id: string) => setCases(await deleteRareCase(id))
  const field = (key: keyof FormState, placeholder: string, multiline = false) => (
    <Input value={form[key]} onChangeText={(value) => update(key, value)} placeholder={placeholder} multiline={multiline} numberOfLines={multiline ? 4 : undefined} />
  )

  return (
    <YStack gap="$4">
      <XStack alignItems="center" gap="$2"><ClipboardList size={23} color="#F4B942" /><YStack><H3 color="#F7F4EA">Soumettre un cas rare</H3><SizableText color="#B7C5C7" size="$2">Décrivez une panne de groupe électrogène non couverte par l’arbre.</SizableText></YStack></XStack>
      <Card backgroundColor="#142328" borderColor="#29434A" borderWidth={1} padding="$4" gap="$3">
        <YStack gap="$2"><SizableText color="#B7C5C7">Symptôme *</SizableText>{field('symptom', 'Ex. arrêt intermittent après 20 minutes')}</YStack>
        <YStack gap="$2"><SizableText color="#B7C5C7">Observations *</SizableText>{field('observations', 'Bruit, odeur, voyants, conditions d’apparition…', true)}</YStack>
        <YStack gap="$2"><SizableText color="#B7C5C7">Tests déjà réalisés</SizableText>{field('tests', 'Mesures, codes défauts, pièces contrôlées…', true)}</YStack>
        <YStack gap="$2"><SizableText color="#B7C5C7">Modèle ou caractéristiques du groupe</SizableText>{field('machine', 'Marque, puissance, tension, motorisation')}</YStack>
        <YStack gap="$2"><SizableText color="#B7C5C7">Contact (facultatif)</SizableText>{field('contact', 'Pour être recontacté')}</YStack>
        <Button minHeight={50} backgroundColor="#F4B942" color="#172226" fontWeight="800" onPress={submit}>Envoyer pour analyse</Button>
        {notice && <SizableText color="#F4B942">{notice}</SizableText>}
      </Card>
      <YStack gap="$3"><XStack justifyContent="space-between" alignItems="center"><H3 color="#F7F4EA">Mes cas soumis</H3><Badge variant="warning">{cases.length}</Badge></XStack>
        {cases.length === 0 ? <Paragraph color="#6F8B8E">Vos cas enregistrés apparaîtront ici.</Paragraph> : cases.map((item) => <Card key={item.id} backgroundColor="#142328" borderColor="#29434A" borderWidth={1} padding="$3" gap="$2"><XStack justifyContent="space-between" alignItems="center"><YStack flex={1} gap="$1"><SizableText color="#F7F4EA" fontWeight="700">{item.symptom}</SizableText><SizableText color="#B7C5C7">{item.machine}</SizableText><Paragraph color="#B7C5C7">{item.observations}</Paragraph><SizableText color="#6F8B8E" size="$2">Soumis le {new Date(item.createdAt).toLocaleDateString('fr-FR')}</SizableText></YStack><YStack alignItems="flex-end" gap="$2"><Badge variant="warning">{item.status}</Badge><Button size="$3" chromeless color="#E19A8B" onPress={() => remove(item.id)} accessibilityLabel="Supprimer ce cas"><Trash2 size={18} /></Button></YStack></XStack></Card>)}
      </YStack>
    </YStack>
  )
}
