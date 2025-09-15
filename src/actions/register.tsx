"use server";

import { IFormData } from "@/types/form-data";
import { saltAndHashPassword } from "@/utils/password";
import prisma from "@/utils/prisma";

export async function registerUser(formData: IFormData) {
  const { email, passsword, confirmPassword } = formData;

  if (passsword !== confirmPassword) {
    return { error: "Пароли не совпадают" };
  }

  if (passsword.length < 6) {
    return { error: "Пароль должен быть не менее 6 символов" };
  }

  try {
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return { error: "Пользователь с таким email уже существует" };
    }

    const pwHash = await saltAndHashPassword(passsword);
    const user = await prisma.user.create({
      data: {
        email: email,
        password: pwHash,
      },
    });

    return user;
  } catch (error) {
    console.error("Ошбика регистрации", error);
    return { error: "Ошбика регистрации" };
  }
}
