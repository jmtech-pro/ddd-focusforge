const CHEERS = ['Locked in!', 'Nice move!', 'You got it!', 'Strong focus!', 'Boom, correct!', 'Clean technique!', 'Level up!']
const TRY_AGAIN = ['Almost! Try again.', 'Not yet. You can do this.', 'Close! Take another look.', 'Good try. Want a hint?']
export const cheer = () => CHEERS[Math.floor(Math.random() * CHEERS.length)]
export const tryAgain = () => TRY_AGAIN[Math.floor(Math.random() * TRY_AGAIN.length)]
