const key = 'questboard:campaigns'

function readCampaigns() {
  const campaigns = JSON.parse(localStorage.getItem(key) ?? '[]')
  if (!Array.isArray(campaigns)) throw new Error('Campanhas inválidas')
  return campaigns
}

export function loadCampaigns() {
  try {
    return readCampaigns()
  } catch {
    return []
  }
}

export function saveCampaign(campaign) {
  const campaigns = readCampaigns()
  campaigns.unshift({ ...campaign, id: crypto.randomUUID() })
  localStorage.setItem(key, JSON.stringify(campaigns))
}
