import { PolicyPage, policyMetadata } from '../_policies/PolicyPage'

export const generateMetadata = () => policyMetadata('privacy')
export default function Page() {
  return <PolicyPage name="privacy"/>
}
