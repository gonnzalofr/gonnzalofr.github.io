// The heart of tmds_encoder.v as it is in the public repository (gonnzalofr/fpga-hdmi, HDMI.srcs/sources_1/new), for the
// listing on the HDMI page. Only the indentation is changed. Copy it again when the RTL changes.

/** The output register, then stage 1. */
export const register = `always @(posedge clk) begin
    if(de) begin
        out <= stage2;
        cnt_r <= cnt_n;
    end
    else begin
        out <=
        ((c0 && c1) ? 10'b1010101011:
        ((c0 && !c1) ? 10'b0010101011:
        ((!c0 && c1) ? 10'b0101010100:
        10'b1101010100)));

        cnt_r <= 0;
    end
end

always @(*) begin
    if(N1 > 4 || (!d[0] && N1 == 4)) begin
        stage1[0] = d[0];
        stage1[1] = stage1[0] ~^ d[1];
        stage1[2] = stage1[1] ~^ d[2];
        stage1[3] = stage1[2] ~^ d[3];
        stage1[4] = stage1[3] ~^ d[4];
        stage1[5] = stage1[4] ~^ d[5];
        stage1[6] = stage1[5] ~^ d[6];
        stage1[7] = stage1[6] ~^ d[7];
        stage1[8] = 1'b0;
    end
    else begin
        stage1[0] = d[0];
        stage1[1] = stage1[0] ^ d[1];
        stage1[2] = stage1[1] ^ d[2];
        stage1[3] = stage1[2] ^ d[3];
        stage1[4] = stage1[3] ^ d[4];
        stage1[5] = stage1[4] ^ d[5];
        stage1[6] = stage1[5] ^ d[6];
        stage1[7] = stage1[6] ^ d[7];
        stage1[8] = 1'b1;
    end`;

/** Stage 2, the rest of the same block. */
export const balance = `    if(cnt_r == 0||N2 == 4) begin
        if(!stage1[8]) begin
            stage2[7:0] = ~stage1[7:0];
            stage2[8] = stage1[8];
            stage2[9] = ~stage1[8];
            cnt_n = cnt_r - $signed(2*N2 - 8);
        end
        else begin
            stage2[7:0] = stage1[7:0];
            stage2[8] = stage1[8];
            stage2[9] = ~stage1[8];
            cnt_n = cnt_r + $signed(2*N2 - 8);
        end
    end
    else if((cnt_r > 0 && N2 > 4) || (cnt_r < 0 && N2 < 4)) begin
        stage2[7:0] = ~stage1[7:0];
        stage2[8] = stage1[8];
        stage2[9] = 1'b1;
        if(stage1[8]) begin
            cnt_n = cnt_r - $signed(2*N2 - 8) + 2;
        end
        else begin
            cnt_n = cnt_r - $signed(2*N2 - 8);
        end
    end
    else begin
        stage2[8:0] = stage1[8:0];
        stage2[9] = 1'b0;
        if(stage1[8]) begin
            cnt_n = cnt_r + $signed(2*N2 - 8);
        end
        else begin
            cnt_n = cnt_r + $signed(2*N2 - 8) - 2;
        end
    end
end`;
