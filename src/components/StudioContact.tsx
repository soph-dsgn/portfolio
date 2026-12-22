import { ContactCta } from './ShowcaseChrome'
import { FocusHeading } from './FocusHeading'
import '../styles/studioContact.css'

function ContactHeading({ text }: { text: string }) {
  return <FocusHeading text={text.replace('? ', '?\n')} />
}

export function StudioContact({ location }: { location?: string }) {
  return <ContactCta location={location} Heading={ContactHeading} />
}
