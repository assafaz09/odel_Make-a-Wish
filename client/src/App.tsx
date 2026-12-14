import { AboutSection } from './components/AboutSection.tsx'
import { QuestionnaireInvite } from './components/QuestionnaireInvite.tsx'
import { PopupStack } from './components/PopupStack.tsx'
import { ScheduleWelcome } from './components/ScheduleWelcome.tsx'
import { StoryIntro } from './components/StoryIntro.tsx'

function App() {
  return (
    <main className="page">
      <ScheduleWelcome />
      <PopupStack />
      <StoryIntro />
      <AboutSection />
      <QuestionnaireInvite />
    </main>
  )
}

export default App
