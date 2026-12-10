import jwt from "jsonwebtoken";

export const generateTokens = (userId) => {
  const accessToken = jwt.sign(
     { id: userId },
     process.env.ACCESS_TOKEN_SECRET || process.env.JWT_SECRET || 'secret123',
     {expiresIn: "15m"}
);

  const refreshToken = jwt.sign(
    { id: userId }, 
    process.env.REFRESH_TOKEN_SECRET || process.env.JWT_SECRET || 'secret123', 
    {expiresIn: "7d"}
);
  return { accessToken, refreshToken };
};
