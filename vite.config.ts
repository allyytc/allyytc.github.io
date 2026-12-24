import { defineConfig } from 'vite'
import { staticPortfolio } from './scripts/static_portfolio'
import { houseFiles } from './scripts/house_files_plugin'
import react from '@vitejs/plugin-react'
import { cabinLayoutWriter } from './scripts/cabin_layout_plugin'

export default defineConfig({
  plugins: [react(), staticPortfolio(), houseFiles(), cabinLayoutWriter()],
  base: './',
})
