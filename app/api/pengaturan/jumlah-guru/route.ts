import { createNumericSettingHandlers } from '../../../utils/numericSettingRoute'
import { SETTING_KEYS } from '../../../utils/settingsStore'

export const { GET, PUT } = createNumericSettingHandlers(
  SETTING_KEYS.jumlahGuru,
  'jumlah_guru',
  'jumlah guru'
)
