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

import { z } from 'zod'

z.config({
  ...z.locales.zhCN(),
  customError: (issue) =>
    issue.code === 'invalid_type' && (issue.input === undefined || issue.input === null) ? '必填' : undefined,
})

const ipv4Schema = z.ipv4()
const ipv6Schema = z.ipv6()
const scopedLinkLocalAddress = /^(fe80:(?::[a-fA-F0-9]{0,4}){0,4})%[a-zA-Z0-9]+$/

export function ipAddressSchema(message = 'IP 地址格式错误') {
  return z.string().refine((address) => {
    if (!address.includes(':')) return ipv4Schema.safeParse(address).success

    // Native IPv6 validation rejects zone identifiers; keep the existing link-local form.
    const scoped = scopedLinkLocalAddress.exec(address)
    return ipv6Schema.safeParse(scoped?.[1] ?? address).success
  }, message)
}

export { z }
