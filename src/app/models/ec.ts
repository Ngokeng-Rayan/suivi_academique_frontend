import { Ue } from "./ue"

export class Ec {
 public code_ec?: number
 public label_ec?: string
 public desc_ec?: string
 public nbh_ec?: number
 public nbc_ec?: number
 public support_cours?: string
 public support_cours_url?: string
 public created_at?: Date
 public updated_at?: Date

 public code_ue?: string
 ue?: Ue
}
