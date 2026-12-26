import { PolicyPage, policyMetadata } from '../_policies/PolicyPage'

export const generateMetadata = () => policyMetadata('returns')
export default function Page() {
  return <PolicyPage name="returns"/>
}
