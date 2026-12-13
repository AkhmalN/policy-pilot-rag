export interface MetadataChunk {
  h1?: string;
  breadcrumb: string;
  title: string;
  parent_markers: string[];
  sub_markers: string[];
}

export interface Chunk {
  chunk_id: string;
  doc_id: string;
  source_file: string;
  section_index: number;
  piece_index: number;
  total_pieces_in_section: number;
  prev_chunk_id: string | null;
  next_chunk_id: string | null;
  parent_markers: string[];
  sub_markers: string[];
  title: string;
  breadcrumb: string;
  metadata: MetadataChunk;
  text: string;
  char_count: number;
}

export interface EmbeddedChunk extends Chunk {
  embedding: number[];
}
