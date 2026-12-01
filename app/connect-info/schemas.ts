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

const connectionIpSchema = z.string({ error: 'IP 地址不能为空' }).nonempty('IP 地址不能为空').pipe(ipAddressSchema())

const enabledDefaultCredentialsSchema = z.object({
  enabled: z.literal(true),
  username: z.string({ error: '默认凭据用户名不能为空' }).nonempty('默认凭据用户名不能为空'),
})

export const defaultCredentialsSchema = z.discriminatedUnion('enabled', [
  z.discriminatedUnion(
    'type',
    [
      enabledDefaultCredentialsSchema.extend({
        type: z.literal('password'),
        password: z.string({ error: '默认凭据密码不能为空' }).nonempty('默认凭据密码不能为空'),
      }),
      enabledDefaultCredentialsSchema.extend({
        type: z.literal('key'),
        privateKey: z.string({ error: '默认凭据密钥不能为空' }).nonempty('默认凭据密钥不能为空'),
        password: z.string().optional(),
      }),
      enabledDefaultCredentialsSchema.extend({
        type: z.literal('no-password'),
      }),
    ],
    { error: '请选择凭据类型' },
  ),
  z.object({ enabled: z.literal(false) }),
])

export type FinalDefaultCredentials = z.infer<typeof defaultCredentialsSchema>

export const bmcConnectionInfoSchema = z.object({
  ip: connectionIpSchema,
  username: z.string().optional(),
  password: z.string().optional(),
})

export const bmcFinalConnectionInfoSchema = z.object({
  ip: connectionIpSchema,
  username: z.string({ error: '用户名不能为空' }).nonempty('用户名不能为空'),
  password: z.string({ error: '密码不能为空' }).nonempty('密码不能为空'),
})

export type BmcFinalConnectionInfo = z.infer<typeof bmcFinalConnectionInfoSchema>

export const bmcHostsListSchema = z.array(bmcFinalConnectionInfoSchema).min(1, '至少需要 1 个 BMC 主机')

export const sshConnectionInfoSchema = z.object({
  ip: connectionIpSchema,
  username: z.string().optional(),
  credentialType: z.enum(['password', 'key', 'no-password']).optional(),
  password: z.string().optional(),
  privateKey: z.string().optional(),
  port: z.number().min(0, '端口号范围必须为 0-65535').max(65535, '端口号范围必须为 0-65535').default(22),
})

export const sshFinalConnectionInfoSchema = z
  .object({
    ip: connectionIpSchema,
    port: z.number().min(0, '端口号范围必须为 0-65535').max(65535, '端口号范围必须为 0-65535').default(22),
    username: z.string({ error: '用户名不能为空' }).nonempty('用户名不能为空'),
  })
  .and(
    z.discriminatedUnion(
      'credentialType',
      [
        z.object({
          credentialType: z.literal('password'),
          password: z.string({ error: '密码不能为空' }).nonempty('密码不能为空'),
        }),
        z.object({
          credentialType: z.literal('key'),
          privateKey: z.string({ error: '密钥不能为空' }).nonempty('密钥不能为空'),
          password: z.string().optional(),
        }),
        z.object({
          credentialType: z.literal('no-password'),
        }),
      ],
      {
        error: (issue) => (issue.code === 'invalid_union' ? '请选择凭据类型' : undefined),
      },
    ),
  )

export type SshFinalConnectionInfo = z.infer<typeof sshFinalConnectionInfoSchema>

export const sshHostsListSchema = z.array(sshFinalConnectionInfoSchema).min(1, '至少需要 1 个 SSH 主机')
