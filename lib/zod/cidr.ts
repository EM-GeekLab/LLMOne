/**
 * Copyright (c) 2025 EM-GeekLab
 * LLMOne is licensed under Mulan PSL v2.
 * You can use this software according to the terms and conditions of the Mulan PSL v2.
 * You may obtain a copy of Mulan PSL v2 at:
 *          http://license.coscl.org.cn/MulanPSL2
 * THIS SOFTWARE IS PROVIDED ON AN "AS IS" BASIS, WITHOUT WARRANTIES OF ANY KIND,
 * EITHER EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO NON-INFRINGEMENT,
 * MERCHANTABILITY OR FIT FOR A PARTICULAR PURPOSE.
 * See the Mulan PSL v2 for more details.
 */

import { ipAddressSchema, z } from '@/lib/zod'

const ipv4CidrSchema = z.cidrv4()
const ipSchema = ipAddressSchema()
const ipv6Prefix = /^(?:12[0-8]|1[01]\d|[1-9]?\d)$/

export const cidrSchema = z.string().refine((value) => {
  if (!value.includes(':')) return ipv4CidrSchema.safeParse(value).success

  const slash = value.indexOf('/')
  return slash !== -1 && ipv6Prefix.test(value.slice(slash + 1)) && ipSchema.safeParse(value.slice(0, slash)).success
}, 'CIDR 格式错误')
