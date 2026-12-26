import { PolicyPage, policyMetadata } from '../_policies/PolicyPage'

export const generateMetadata = () => policyMetadata('terms')
export default function Page() {
  return <PolicyPage name="terms"/>
}
