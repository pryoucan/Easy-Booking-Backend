export const otpGenerator = () => {
    const spectrum = "abcdefghijklmno0123456789pqrstuvwxyz";
    let otp = "";
    for(let i = 0; i < 6; i++) {
        const index = Math.floor(Math.random() * spectrum.length);
        otp += spectrum[index];
    }
    return otp;
};