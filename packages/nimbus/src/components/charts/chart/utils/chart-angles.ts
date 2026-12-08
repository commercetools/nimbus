/**
 * Converts the angles of a Nimbus chart to the angles that Recharts reads.
 *
 * Nimbus angles are degrees, clockwise from 12 o'clock. Recharts measures
 * degrees counterclockwise from 3 o'clock, so `recharts = 90 - nimbus`. A sweep
 * larger than 360 degrees is limited to 360 degrees, in the same direction.
 *
 * @param startAngle - Where the first mark starts, in Nimbus degrees
 * @param endAngle - Where the last mark ends, in Nimbus degrees
 * @returns The same sweep as Recharts `startAngle` and `endAngle`
 */
export const toRechartsAngles = (
  startAngle: number,
  endAngle: number
): { startAngle: number; endAngle: number } => {
  const sweep = endAngle - startAngle;
  const limitedEnd =
    Math.abs(sweep) > 360 ? startAngle + Math.sign(sweep) * 360 : endAngle;
  return { startAngle: 90 - startAngle, endAngle: 90 - limitedEnd };
};
