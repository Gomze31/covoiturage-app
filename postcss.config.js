import tailwindcss from 'tailwindcss'
import autoprefixer from 'autoprefixer'
import tailwindNesting from 'tailwindcss/nesting/index.js'

export default {
  plugins: [
    tailwindNesting,
    tailwindcss,
    autoprefixer,
  ],
}
